import { outcomeBadgeClass } from '../data/constants'

function EventLog({ events }) {
  return (
    <div className="flex flex-col">
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
        Event Log <span className="text-slate-500">({events.length} balls)</span>
      </h2>

      {events.length === 0 ? (
        <p className="rounded-md border border-dashed border-slate-800 px-3 py-6 text-center text-xs text-slate-500">
          No events tagged yet. Select a fielder, click the ground, then log an outcome.
        </p>
      ) : (
        <div className="max-h-[45vh] overflow-y-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-900 text-slate-400">
              <tr>
                <th className="px-2.5 py-2 font-medium">Ball</th>
                <th className="px-2.5 py-2 font-medium">Fielder</th>
                <th className="px-2.5 py-2 font-medium">Outcome</th>
                <th className="px-2.5 py-2 font-medium text-right">Runs</th>
                <th className="px-2.5 py-2 font-medium text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {events.map((event, index) => (
                <tr key={event.id} className="bg-slate-900/40 hover:bg-slate-900">
                  <td className="px-2.5 py-2 text-slate-500">{events.length - index}</td>
                  <td className="px-2.5 py-2 text-slate-200">{event.fielderName}</td>
                  <td className="px-2.5 py-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${outcomeBadgeClass(event.outcomeId)}`}
                    >
                      {event.outcomeLabel}
                    </span>
                  </td>
                  <td
                    className={`px-2.5 py-2 text-right font-mono ${
                      event.runs > 0
                        ? 'text-emerald-400'
                        : event.runs < 0
                          ? 'text-red-400'
                          : 'text-slate-400'
                    }`}
                  >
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
  )
}

export default EventLog
