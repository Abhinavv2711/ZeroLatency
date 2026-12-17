import { useState } from 'react'
import { retestBug, runAdversarialQA, startWarRoom } from './api'
import InputForm from './components/InputForm'
import QAPanel from './components/QAPanel'
import ScoreMeter from './components/ScoreMeter'
import WarRoomFeed from './components/WarRoomFeed'

const initialForm = {
  project_name: '',
  idea_summary: '',
  target_url: '',
  api_spec_url: '',
}

export default function App() {
  const [form, setForm] = useState(initialForm)
  const [session, setSession] = useState(null)
  const [score, setScore] = useState(null)

  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState('')

  const [qa, setQa] = useState(null)
  const [qaLoading, setQaLoading] = useState(false)
  const [qaError, setQaError] = useState('')

  const [retesting, setRetesting] = useState({})
  const [retestErrors, setRetestErrors] = useState({})

  function handleFieldChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleStart(event) {
    event.preventDefault()
    if (starting) return

    const projectName = form.project_name.trim()
    const ideaSummary = form.idea_summary.trim()
    if (!projectName || !ideaSummary) {
      setStartError('Project name and idea summary are required.')
      return
    }

    setStarting(true)
    setStartError('')

    const payload = {
      project_name: projectName,
      idea_summary: ideaSummary,
    }
    if (form.target_url.trim()) payload.target_url = form.target_url.trim()
    if (form.api_spec_url.trim()) payload.api_spec_url = form.api_spec_url.trim()

    try {
      const data = await startWarRoom(payload)
      setSession({
        session_id: data.session_id,
        status: data.status || 'debating',
        rounds: Array.isArray(data.rounds) ? data.rounds : [],
        risk_checklist: Array.isArray(data.risk_checklist)
          ? data.risk_checklist
          : [],
      })
      if (typeof data.hardened_score === 'number') {
        setScore(data.hardened_score)
      }
      setQa(null)
      setQaError('')
      setRetesting({})
      setRetestErrors({})
    } catch (err) {
      setStartError(err.message || 'Could not start the war room.')
    } finally {
      setStarting(false)
    }
  }

  async function handleRunQA() {
    if (qaLoading) return
    if (!session?.session_id) {
      setQaError('Start a war room session first.')
      return
    }
    const targetUrl = form.target_url.trim()
    if (!targetUrl) {
      setQaError('Enter a target URL in the briefing form before running QA.')
      return
    }

    setQaLoading(true)
    setQaError('')

    const riskIds = (session.risk_checklist || [])
      .map((item) => item.id)
      .filter(Boolean)

    try {
      const data = await runAdversarialQA({
        session_id: session.session_id,
        target_url: targetUrl,
        risk_checklist: riskIds,
      })

      setQa({
        discovered_routes: Array.isArray(data.discovered_routes)
          ? data.discovered_routes
          : [],
        bugs: (Array.isArray(data.bugs) ? data.bugs : []).map((bug) => ({
          ...bug,
          retest_status: null,
        })),
      })
      if (typeof data.hardened_score === 'number') {
        setScore(data.hardened_score)
      }
      setRetesting({})
      setRetestErrors({})
    } catch (err) {
      setQaError(err.message || 'Adversarial QA failed.')
    } finally {
      setQaLoading(false)
    }
  }

  async function handleRetest(bugId) {
    if (!session?.session_id || retesting[bugId]) return

    setRetesting((prev) => ({ ...prev, [bugId]: true }))
    setRetestErrors((prev) => {
      if (!prev[bugId]) return prev
      const next = { ...prev }
      delete next[bugId]
      return next
    })

    try {
      const data = await retestBug({
        session_id: session.session_id,
        bug_id: bugId,
      })

      setQa((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          bugs: prev.bugs.map((bug) =>
            bug.id === bugId
              ? {
                  ...bug,
                  status: data.status === 'fixed' ? 'fixed' : 'open',
                  retest_status: data.status,
                  evidence_log: data.evidence_log || bug.evidence_log,
                }
              : bug,
          ),
        }
      })
      if (typeof data.hardened_score === 'number') {
        setScore(data.hardened_score)
      }
    } catch (err) {
      setRetestErrors((prev) => ({
        ...prev,
        [bugId]: err.message || 'Retest failed.',
      }))
    } finally {
      setRetesting((prev) => ({ ...prev, [bugId]: false }))
    }
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-zinc-800/90 bg-zinc-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-sm bg-red-600 font-mono text-sm font-bold text-white"
              aria-hidden="true"
            >
              R
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight text-zinc-100">
                RedRoom <span className="text-red-500">AI</span>
              </div>
              <div className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500 sm:block">
                Adversarial War Room + QA
              </div>
            </div>
          </div>
          {score !== null ? (
            <ScoreMeter score={score} />
          ) : (
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-700" />
              No session
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-14 px-5 py-10 sm:px-6 sm:py-12">
        <InputForm
          form={form}
          onChange={handleFieldChange}
          onSubmit={handleStart}
          loading={starting}
          error={startError}
        />

        <WarRoomFeed session={session} />

        <QAPanel
          session={session}
          targetUrl={form.target_url}
          qa={qa}
          loading={qaLoading}
          error={qaError}
          onRun={handleRunQA}
          retesting={retesting}
          retestErrors={retestErrors}
          onRetest={handleRetest}
        />
      </main>

      <footer className="border-t border-zinc-900">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-5 py-5 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>RedRoom AI · Break → Fix → Retest</span>
          <span>API · localhost:8000</span>
        </div>
      </footer>
    </div>
  )
}
