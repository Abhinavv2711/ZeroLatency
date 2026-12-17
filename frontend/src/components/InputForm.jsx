import { AlertIcon, ArrowRightIcon, Spinner } from './Icons'
import { inputClass, primaryButtonClass } from './ui'

function Label({ htmlFor, children, optional = false }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex items-baseline justify-between gap-2 text-xs font-medium text-zinc-300"
    >
      <span>{children}</span>
      {optional && (
        <span className="font-mono text-[10px] font-normal uppercase tracking-wider text-zinc-600">
          optional
        </span>
      )}
    </label>
  )
}

export default function InputForm({
  form,
  onChange,
  onSubmit,
  loading,
  error,
}) {
  return (
    <section aria-labelledby="briefing-heading">
      <div className="mb-5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500">
          01 / Briefing
        </p>
        <h2
          id="briefing-heading"
          className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl"
        >
          Submit the idea. Let the room tear it apart.
        </h2>
      </div>

      <form
        onSubmit={onSubmit}
        className="rounded-md border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="project_name">Project name</Label>
            <input
              id="project_name"
              name="project_name"
              type="text"
              required
              autoComplete="off"
              value={form.project_name}
              onChange={(event) => onChange('project_name', event.target.value)}
              placeholder="e.g. Atlas Checkout"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="idea_summary">Idea summary</Label>
            <textarea
              id="idea_summary"
              name="idea_summary"
              required
              rows={4}
              value={form.idea_summary}
              onChange={(event) => onChange('idea_summary', event.target.value)}
              placeholder="What are you building, for whom, and what has to go right?"
              className={`${inputClass} min-h-[104px] resize-y leading-relaxed`}
            />
          </div>

          <div>
            <Label htmlFor="target_url" optional>
              Target URL
            </Label>
            <input
              id="target_url"
              name="target_url"
              type="url"
              autoComplete="off"
              spellCheck={false}
              value={form.target_url}
              onChange={(event) => onChange('target_url', event.target.value)}
              placeholder="https://staging.example.com"
              className={`${inputClass} font-mono text-[13px]`}
            />
          </div>

          <div>
            <Label htmlFor="api_spec_url" optional>
              API spec URL
            </Label>
            <input
              id="api_spec_url"
              name="api_spec_url"
              type="url"
              autoComplete="off"
              spellCheck={false}
              value={form.api_spec_url}
              onChange={(event) => onChange('api_spec_url', event.target.value)}
              placeholder="https://example.com/openapi.json"
              className={`${inputClass} font-mono text-[13px]`}
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-zinc-500">
            Three adversarial personas critique the idea and return a risk
            checklist for QA.
          </p>
          <button
            type="submit"
            disabled={loading}
            className={`${primaryButtonClass} shrink-0`}
          >
            {loading ? (
              <>
                <Spinner />
                Convening war room…
              </>
            ) : (
              <>
                Start War Room
                <ArrowRightIcon />
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  )
}
