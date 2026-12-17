import { badgeClass } from './ui'

const severityStyles = {
  critical: 'border-red-500 bg-red-600 text-white',
  high: 'border-amber-300 bg-amber-400 text-zinc-950',
  medium: 'border-zinc-600 bg-zinc-800 text-zinc-200',
}

export function SeverityBadge({ severity }) {
  const key = String(severity || '').toLowerCase()
  const style = severityStyles[key] || severityStyles.medium
  return (
    <span className={`${badgeClass} ${style}`}>
      {key || 'unknown'}
    </span>
  )
}

const personaStyles = {
  'red-teamer': 'border-red-500/40 bg-red-500/10 text-red-300',
  'systems architect': 'border-sky-500/40 bg-sky-500/10 text-sky-300',
  'market critic': 'border-amber-500/40 bg-amber-500/10 text-amber-300',
}

export function PersonaBadge({ persona }) {
  const label = persona || 'Unknown persona'
  const style =
    personaStyles[String(label).toLowerCase()] ||
    'border-zinc-700 bg-zinc-900 text-zinc-300'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  )
}

export function TypeBadge({ type }) {
  const label = type ? String(type).replace(/_/g, ' ') : 'unknown'
  return (
    <span className={`${badgeClass} border-zinc-700 bg-transparent text-zinc-400`}>
      {label}
    </span>
  )
}

const riskStyles = {
  pending: 'border-zinc-700 bg-zinc-900 text-zinc-400',
  failed: 'border-red-500/40 bg-red-500/15 text-red-300',
  passed: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
}

export function RiskStatusBadge({ status }) {
  const key = String(status || 'pending').toLowerCase()
  const style = riskStyles[key] || riskStyles.pending
  return (
    <span className={`${badgeClass} ${style}`}>{key}</span>
  )
}

const bugStatusStyles = {
  fixed: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  still_failing: 'border-red-500/40 bg-red-500/15 text-red-300',
  open: 'border-zinc-600 bg-zinc-800 text-zinc-200',
}

export function BugStatusBadge({ bug }) {
  const isFixed = bug.status === 'fixed'
  const key = isFixed
    ? 'fixed'
    : bug.retest_status === 'still_failing'
      ? 'still_failing'
      : 'open'
  const label = key === 'still_failing' ? 'still failing' : key
  return (
    <span className={`${badgeClass} ${bugStatusStyles[key]}`}>{label}</span>
  )
}
