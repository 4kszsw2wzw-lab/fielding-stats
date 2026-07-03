import { fielderBadge } from '../data/teams'

function FielderGrid({ fielders, selectedFielderId, onSelectFielder }) {
  return (
    <aside className="flex h-full w-full flex-col bg-slate-900 border-r border-slate-800">
      <div className="px-4 py-3 border-b border-slate-800">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Active Fielders
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2">
        <div className="grid grid-cols-1 gap-2">
          {fielders.map((fielder) => {
            const isSelected = fielder.id === selectedFielderId
            return (
              <button
                key={fielder.id}
                type="button"
                onClick={() => onSelectFielder(fielder.id)}
                className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500'
                    : 'border-slate-800 bg-slate-800/50 hover:bg-slate-800 hover:border-slate-700'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold tracking-tight ${
                    isSelected ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-200'
                  }`}
                >
                  {fielderBadge(fielder)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-slate-100">
                    {fielder.name}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </aside>
  )
}

export default FielderGrid
