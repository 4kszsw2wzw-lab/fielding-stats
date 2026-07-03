import { useMemo, useState } from 'react'
import MiniWagonWheel from './MiniWagonWheel'
import { OUTCOME_CATEGORIES, outcomeBadgeClass } from '../data/constants'

function statsFor(fielderName, events) {
  const fielderEvents = events.filter((e) => e.fielderName === fielderName)
  const counts = {}
  const categoryCounts = Object.fromEntries(OUTCOME_CATEGORIES.map((c) => [c.name, 0]))
  const categoryByOutcomeId = {}
  for (const category of OUTCOME_CATEGORIES) {
    for (const [left, right] of category.pairs) {
      categoryByOutcomeId[left.id] = category.name
      categoryByOutcomeId[right.id] = category.name
      counts[left.id] = 0
      counts[right.id] = 0
    }
  }
  let totalRuns = 0
  for (const event of fielderEvents) {
    counts[event.outcomeId] = (counts[event.outcomeId] ?? 0) + 1
    const categoryName = categoryByOutcomeId[event.outcomeId]
    if (categoryName) categoryCounts[categoryName] += 1
    totalRuns += event.runs
  }
  return { events: fielderEvents, counts, categoryCounts, totalRuns, totalBalls: fielderEvents.length }
}

function SummaryTable({ fielders, events, onSelect }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-800">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-800/60 text-xs uppercase tracking-wide text-slate-400">
          <tr>
            <th className="px-3 py-2">Fielder</th>
            {OUTCOME_CATEGORIES.map((c) => (
              <th key={c.name} className="px-3 py-2 text-right">
                {c.name}
              </th>
            ))}
            <th className="px-3 py-2 text-right">Balls</th>
            <th className="px-3 py-2 text-right">Runs +/-</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {fielders.map((fielder) => {
            const stats = statsFor(fielder.name, events)
            return (
              <tr
                key={fielder.id}
                onClick={() => onSelect(fielder.name)}
                className="cursor-pointer bg-slate-900/40 hover:bg-slate-800/60"
              >
                <td className="px-3 py-2 font-medium text-slate-100">{fielder.name}</td>
                {OUTCOME_CATEGORIES.map((c) => (
                  <td key={c.name} className="px-3 py-2 text-right text-slate-300">
                    {stats.categoryCounts[c.name]}
                  </td>
                ))}
                <td className="px-3 py-2 text-right text-slate-300">{stats.totalBalls}</td>
                <td
                  className={`px-3 py-2 text-right font-mono ${
                    stats.totalRuns > 0
                      ? 'text-emerald-400'
                      : stats.totalRuns < 0
                        ? 'text-red-400'
                        : 'text-slate-400'
                  }`}
                >
                  {stats.totalRuns > 0 ? `+${stats.totalRuns}` : stats.totalRuns}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function DetailView({ fielder, events, onBack }) {
  const stats = useMemo(() => statsFor(fielder.name, events), [fielder.name, events])

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="mb-3 text-xs font-medium text-slate-400 hover:text-slate-200"
      >
        ← Back to summary
      </button>

      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-100">{fielder.name}</h3>
        </div>
        <div
          className={`font-mono text-lg font-bold ${
            stats.totalRuns > 0
              ? 'text-emerald-400'
              : stats.totalRuns < 0
                ? 'text-red-400'
                : 'text-slate-400'
          }`}
        >
          {stats.totalRuns > 0 ? `+${stats.totalRuns}` : stats.totalRuns} runs
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[240px_1fr]">
        <div className="mx-auto w-full max-w-[240px]">
          <MiniWagonWheel events={stats.events} />
        </div>

        <div>
          <div className="mb-4 space-y-2">
            {OUTCOME_CATEGORIES.map((category) => (
              <div key={category.name}>
                <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                  {category.name} ({stats.categoryCounts[category.name]})
                </div>
                <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                  {category.pairs.flat().map((o) => (
                    <div
                      key={o.id}
                      className="rounded border border-slate-800 bg-slate-900/60 px-1.5 py-1 text-center"
                    >
                      <div className="text-sm font-bold text-slate-100">{stats.counts[o.id]}</div>
                      <div className="truncate text-[9px] uppercase tracking-wide text-slate-500">
                        {o.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {stats.events.length === 0 ? (
            <p className="rounded-md border border-dashed border-slate-800 px-3 py-6 text-center text-xs text-slate-500">
              No balls tagged for this fielder yet.
            </p>
          ) : (
            <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-slate-900 text-slate-400">
                  <tr>
                    <th className="px-2.5 py-2 font-medium">Event</th>
                    <th className="px-2.5 py-2 font-medium text-right">Runs</th>
                    <th className="px-2.5 py-2 font-medium text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {stats.events.map((event) => (
                    <tr key={event.id} className="bg-slate-900/40">
                      <td className="px-2.5 py-2">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${outcomeBadgeClass(event.outcomeId)}`}
                        >
                          {event.outcomeLabel}
                        </span>
                      </td>
                      <td className="px-2.5 py-2 text-right font-mono text-slate-300">
                        {event.runs > 0 ? `+${event.runs}` : event.runs}
                      </td>
                      <td className="px-2.5 py-2 text-right text-slate-500">{event.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function FielderDashboard({ open, onClose, fielders, events }) {
  const [selectedName, setSelectedName] = useState(null)

  if (!open) return null

  const selectedFielder = fielders.find((f) => f.name === selectedName) ?? null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
      <div className="flex max-h-[85vh] w-full max-w-5xl flex-col rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
          <h2 className="text-base font-bold text-slate-100">Fielder Dashboard</h2>
          <button
            type="button"
            onClick={() => {
              setSelectedName(null)
              onClose()
            }}
            className="rounded-md px-2 py-1 text-sm text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          {selectedFielder ? (
            <DetailView fielder={selectedFielder} events={events} onBack={() => setSelectedName(null)} />
          ) : (
            <SummaryTable fielders={fielders} events={events} onSelect={setSelectedName} />
          )}
        </div>
      </div>
    </div>
  )
}

export default FielderDashboard
