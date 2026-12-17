function clampScore(score) {
  const numeric = Number(score)
  if (!Number.isFinite(numeric)) return 0
  return Math.min(100, Math.max(0, Math.round(numeric)))
}

export default function ScoreMeter({ score }) {
  if (score === null || score === undefined) return null
  const value = clampScore(score)
  const barColor =
    value >= 70 ? 'bg-emerald-400' : value >= 40 ? 'bg-amber-400' : 'bg-red-500'

  return (
    <div className="flex items-center gap-3">
      <div className="text-right">
        <div className="font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-zinc-500">
          Hardened Score
        </div>
        <div className="font-mono leading-tight">
          <span className="text-xl font-semibold tabular-nums text-zinc-100">
            {value}
          </span>
          <span className="text-[11px] text-zinc-500">/100</span>
        </div>
      </div>
      <div
        className="h-2 w-24 overflow-hidden rounded-full bg-zinc-800 sm:w-36"
        role="progressbar"
        aria-label="Hardened score"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${barColor}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}
