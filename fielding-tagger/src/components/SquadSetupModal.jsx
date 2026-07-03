function SquadColumn({ teamName, squad, xiIds, onTogglePlayer }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-100">{teamName}</h3>
        <span
          className={`font-mono text-xs ${xiIds.length === 11 ? 'text-emerald-400' : 'text-amber-400'}`}
        >
          {xiIds.length}/11 selected
        </span>
      </div>
      <div className="space-y-1">
        {squad.map((player) => {
          const checked = xiIds.includes(player.id)
          const disabled = !checked && xiIds.length >= 11
          return (
            <label
              key={player.id}
              className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm transition-colors ${
                checked
                  ? 'border-emerald-600 bg-emerald-500/10 text-slate-100'
                  : disabled
                    ? 'border-slate-800 text-slate-600'
                    : 'border-slate-800 text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={() => onTogglePlayer(player.id)}
                className="accent-emerald-500"
              />
              {player.name}
            </label>
          )
        })}
      </div>
    </div>
  )
}

function SquadSetupModal({
  open,
  onClose,
  teamAName,
  teamBName,
  teamASquad,
  teamBSquad,
  teamAXI,
  teamBXI,
  onToggleTeamAPlayer,
  onToggleTeamBPlayer,
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
          <h2 className="text-base font-bold text-slate-100">Playing XI</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-2 py-1 text-sm text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 overflow-y-auto px-5 py-4">
          <SquadColumn
            teamName={teamAName}
            squad={teamASquad}
            xiIds={teamAXI}
            onTogglePlayer={onToggleTeamAPlayer}
          />
          <SquadColumn
            teamName={teamBName}
            squad={teamBSquad}
            xiIds={teamBXI}
            onTogglePlayer={onToggleTeamBPlayer}
          />
        </div>

        <div className="border-t border-slate-800 px-5 py-3 text-right">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}

export default SquadSetupModal
