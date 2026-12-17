import { useState } from 'react'
import { resolveAssetUrl } from '../api'
import { BugStatusBadge, SeverityBadge, TypeBadge } from './Badges'
import { ImageIcon, RefreshIcon, Spinner } from './Icons'
import { secondaryButtonClass } from './ui'

function SectionLabel({ children }) {
  return (
    <div className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-500">
      {children}
    </div>
  )
}

export default function BugCard({
  bug,
  retesting,
  retestError,
  onRetest,
}) {
  const [imageFailed, setImageFailed] = useState(false)
  const screenshotUrl = bug.screenshot_path
    ? resolveAssetUrl(bug.screenshot_path)
    : ''
  const replaySteps = Array.isArray(bug.replay_steps) ? bug.replay_steps : []
  const isFixed = bug.status === 'fixed'

  return (
    <article
      className={`flex flex-col rounded-md border bg-zinc-900/40 transition ${
        isFixed ? 'border-emerald-500/25' : 'border-zinc-800 hover:border-zinc-700'
      }`}
    >
      <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-800/80 px-4 py-3">
        <SeverityBadge severity={bug.severity} />
        <TypeBadge type={bug.type} />
        <span className="ml-auto">
          <BugStatusBadge bug={bug} />
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-4 py-4">
        <div>
          <h4 className="text-[15px] font-semibold leading-snug text-zinc-100">
            {bug.title || 'Untitled finding'}
          </h4>
          <p className="mt-1 font-mono text-[10px] text-zinc-500">{bug.id}</p>
        </div>

        <div>
          <SectionLabel>Replay steps</SectionLabel>
          {replaySteps.length > 0 ? (
            <ol className="mt-2 space-y-1.5">
              {replaySteps.map((step, index) => (
                <li key={index} className="flex gap-2 text-sm leading-relaxed text-zinc-300">
                  <span className="w-4 shrink-0 font-mono text-[11px] text-zinc-500">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 break-words">{step}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-sm text-zinc-500">No replay steps captured.</p>
          )}
        </div>

        <div>
          <SectionLabel>Evidence log</SectionLabel>
          <pre className="scroll-thin mt-2 max-h-36 overflow-auto whitespace-pre-wrap break-words rounded-sm border border-zinc-800 bg-zinc-950 p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
            {bug.evidence_log || '—'}
          </pre>
        </div>

        <div>
          <SectionLabel>Screenshot</SectionLabel>
          {screenshotUrl && !imageFailed ? (
            <>
              <a
                href={screenshotUrl}
                target="_blank"
                rel="noreferrer"
                className="group mt-2 block overflow-hidden rounded-sm border border-zinc-800 bg-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
                title="Open screenshot in new tab"
              >
                <img
                  src={screenshotUrl}
                  alt={`Screenshot evidence for ${bug.title || bug.id}`}
                  loading="lazy"
                  onError={() => setImageFailed(true)}
                  className="max-h-48 w-full object-cover object-top transition group-hover:opacity-85"
                />
              </a>
              <p
                className="mt-1.5 truncate font-mono text-[10px] text-zinc-600"
                title={bug.screenshot_path}
              >
                {bug.screenshot_path}
              </p>
            </>
          ) : (
            <div className="mt-2 flex items-center gap-2 rounded-sm border border-dashed border-zinc-800 bg-zinc-950/60 px-3 py-2.5 text-xs text-zinc-500">
              <ImageIcon className="h-3.5 w-3.5 shrink-0" />
              <span>
                {imageFailed
                  ? 'Screenshot could not be loaded.'
                  : 'No screenshot captured.'}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-zinc-800/80 px-4 py-3">
        {retestError && (
          <p role="alert" className="min-w-0 flex-1 text-xs leading-relaxed text-red-400">
            {retestError}
          </p>
        )}
        <button
          type="button"
          onClick={() => onRetest(bug.id)}
          disabled={retesting}
          className={`${secondaryButtonClass} ml-auto shrink-0`}
        >
          {retesting ? (
            <>
              <Spinner className="h-3.5 w-3.5" />
              Retesting…
            </>
          ) : (
            <>
              <RefreshIcon className="h-3.5 w-3.5" />
              Retest Fix
            </>
          )}
        </button>
      </div>
    </article>
  )
}
