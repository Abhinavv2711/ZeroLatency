import { useMemo } from 'react'
import BugCard from './BugCard'
import { AlertIcon, RouteIcon, Spinner } from './Icons'
import { primaryButtonClass } from './ui'

const severityRank = { critical: 0, high: 1, medium: 2 }

export default function QAPanel({
  session,
  targetUrl,
  qa,
  loading,
  error,
  onRun,
  retesting,
  retestErrors,
  onRetest,
}) {
  const locked = !session?.session_id
  const routes = qa?.discovered_routes || []
  const bugs = useMemo(() => {
    return [...(qa?.bugs || [])].sort((a, b) => {
      const aRank = severityRank[String(a.severity).toLowerCase()] ?? 3
      const bRank = severityRank[String(b.severity).toLowerCase()] ?? 3
      return aRank - bRank
    })
  }, [qa])

  const fixedCount = bugs.filter((bug) => bug.status === 'fixed').length
  const openCount = bugs.length - fixedCount
  const hasTarget = Boolean(targetUrl?.trim())
  const blockedReason = locked
    ? 'Locked — start a war room session to unlock adversarial QA.'
    : !hasTarget
      ? 'Target URL required — add one in the briefing above.'
      : ''

  return (
    <section aria-labelledby="qa-heading">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500">
            03 / Adversarial QA
          </p>
          <h2
            id="qa-heading"
            className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl"
          >
            Surface Discovery &amp; Break Report
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-zinc-500">
            Map the live surface, fuzz the risky paths, and retest each fix
            against the same evidence.
          </p>
        </div>
        <button
          type="button"
          onClick={onRun}
          disabled={loading || locked}
          className={`${primaryButtonClass} shrink-0`}
        >
          {loading ? (
            <>
              <Spinner />
              Fuzzing surface…
            </>
          ) : (
            'Run Adversarial QA'
          )}
        </button>
      </div>

      {blockedReason && (
        <p className="mb-4 text-xs text-zinc-500">{blockedReason}</p>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!qa && !loading && (
        <div className="rounded-md border border-dashed border-zinc-800 bg-zinc-900/20 px-5 py-8 text-center">
          <p className="text-sm text-zinc-500">
            No QA run yet. Dispatch the crawler to discover routes and collect
            break reports.
          </p>
        </div>
      )}

      {!qa && loading && (
        <div className="overflow-hidden rounded-md border border-zinc-800 bg-zinc-900/30 p-5">
          <div className="flex items-center gap-3 text-sm text-zinc-300">
            <Spinner className="h-4 w-4 text-zinc-400" />
            Crawling target, mapping routes, and fuzzing inputs…
          </div>
          <div className="relative mt-4 h-1 overflow-hidden rounded-full bg-zinc-800">
            <div className="animate-scan h-full w-1/4 rounded-full bg-zinc-300" />
          </div>
        </div>
      )}

      {qa && (
        <div className="space-y-6">
          <div className="rounded-md border border-zinc-800 bg-zinc-900/40 p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold tracking-tight text-zinc-200">
                <RouteIcon className="h-4 w-4 text-zinc-500" />
                Discovered Routes
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                {routes.length} route{routes.length === 1 ? '' : 's'}
              </span>
            </div>
            {routes.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {routes.map((route, index) => (
                  <li
                    key={`${route}-${index}`}
                    className="break-all rounded-sm border border-zinc-700 bg-zinc-950 px-2.5 py-1 font-mono text-xs text-zinc-200"
                  >
                    {route}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-zinc-500">
                No routes discovered.
              </p>
            )}
          </div>

          <div>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold tracking-tight text-zinc-200">
                Break Report
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                {bugs.length} finding{bugs.length === 1 ? '' : 's'} · {openCount}{' '}
                open · {fixedCount} fixed
              </span>
            </div>

            {bugs.length === 0 ? (
              <div className="rounded-md border border-dashed border-zinc-800 bg-zinc-900/20 px-5 py-8 text-center text-sm text-zinc-500">
                No breaks found. Suspiciously quiet.
              </div>
            ) : (
              <div className="grid items-start gap-4 lg:grid-cols-2">
                {bugs.map((bug) => (
                  <BugCard
                    key={bug.id}
                    bug={bug}
                    retesting={Boolean(retesting[bug.id])}
                    retestError={retestErrors?.[bug.id]}
                    onRetest={onRetest}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
