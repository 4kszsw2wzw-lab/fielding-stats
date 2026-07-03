import EventLog from './EventLog'
import { OUTCOME_CATEGORIES } from '../data/constants'

function OutcomeButton({ outcome, isSelected, disabled, onSelect }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(outcome)}
      className={`rounded-md px-2 py-1.5 text-left text-[11px] font-semibold leading-tight text-white shadow transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${outcome.color} ${
        isSelected ? 'ring-2 ring-white' : ''
      }`}
    >
      {outcome.label}
    </button>
  )
}

function ActionPanel({ ballActive, pendingOutcomeId, onSelectOutcome, runs, onRunsChange, events }) {
  return (
    <aside className="flex h-full w-full flex-col bg-slate-900 border-l border-slate-800">
      <div className="px-4 py-3 border-b border-slate-800">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Tag Fielding Event
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Categorized fielding event buttons */}
        <div className="space-y-3">
          {OUTCOME_CATEGORIES.map((category) => (
            <div key={category.name}>
              <h3 className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                {category.name}
              </h3>
              <div className="space-y-1">
                {category.pairs.map(([left, right]) => (
                  <div key={left.id} className="grid grid-cols-2 gap-1">
                    <OutcomeButton
                      outcome={left}
                      isSelected={pendingOutcomeId === left.id}
                      disabled={!ballActive}
                      onSelect={onSelectOutcome}
                    />
                    <OutcomeButton
                      outcome={right}
                      isSelected={pendingOutcomeId === right.id}
                      disabled={!ballActive}
                      onSelect={onSelectOutcome}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
          {!ballActive && (
            <p className="text-xs text-amber-400">
              Click Start Ball, then select a fielder, ground spot, and event.
            </p>
          )}
        </div>

        {/* Runs saved / conceded */}
        <div>
          <label htmlFor="runs" className="mb-1.5 block text-sm font-medium text-slate-300">
            Runs Saved / Conceded
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onRunsChange(runs - 1)}
              className="h-9 w-9 shrink-0 rounded-md bg-slate-800 text-slate-200 hover:bg-slate-700"
            >
              −
            </button>
            <input
              id="runs"
              type="number"
              value={runs}
              onChange={(e) => onRunsChange(Number(e.target.value))}
              className="h-9 w-full rounded-md border border-slate-700 bg-slate-950 px-3 text-center text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => onRunsChange(runs + 1)}
              className="h-9 w-9 shrink-0 rounded-md bg-slate-800 text-slate-200 hover:bg-slate-700"
            >
              +
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Positive = runs saved · Negative = runs conceded
          </p>
        </div>

        <EventLog events={events} />
      </div>
    </aside>
  )
}

export default ActionPanel
