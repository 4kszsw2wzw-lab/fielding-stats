import { formatOvers } from '../utils/overs'
import { currentBattingTeam, currentBowlingTeam } from '../utils/matchSetup'

const FORMAT_PRESETS = [
  { label: 'T20', overs: 20 },
  { label: 'ODI', overs: 50 },
]

function MatchSetupBar({
  matchSetup,
  matchState,
  onTeamNameChange,
  onTossWinnerChange,
  onTossDecisionChange,
  onOversLimitChange,
  onStartInnings2,
  canStartInnings2,
  onOpenSquadSetup,
}) {
  const battingTeam = currentBattingTeam(matchSetup)
  const bowlingTeam = currentBowlingTeam(matchSetup)
  const isSecondInnings = matchSetup.currentInnings === 2 && matchSetup.innings1Result

  const target = isSecondInnings ? matchSetup.innings1Result.runs + 1 : null
  const needed = isSecondInnings ? target - matchState.runs : null
  const ballsBowled = matchState.balls
  const ballsLimit = matchSetup.oversLimit ? matchSetup.oversLimit * 6 : null
  const ballsRemaining = ballsLimit != null ? ballsLimit - ballsBowled : null

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-slate-800 bg-slate-950 px-4 py-2 text-xs">
      <div className="flex items-center gap-1.5">
        <input
          value={matchSetup.teamA}
          onChange={(e) => onTeamNameChange('A', e.target.value)}
          className="w-24 rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-slate-100 focus:border-emerald-500 focus:outline-none"
        />
        <span className="text-slate-600">vs</span>
        <input
          value={matchSetup.teamB}
          onChange={(e) => onTeamNameChange('B', e.target.value)}
          className="w-24 rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-slate-100 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div className="hidden h-6 w-px bg-slate-800 sm:block" />

      <div className="flex items-center gap-1.5 text-slate-400">
        <span>Toss:</span>
        <select
          value={matchSetup.tossWinner ?? ''}
          onChange={(e) => onTossWinnerChange(e.target.value || null)}
          className="rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-slate-100 focus:outline-none"
        >
          <option value="">Winner…</option>
          <option value="A">{matchSetup.teamA}</option>
          <option value="B">{matchSetup.teamB}</option>
        </select>
        <select
          value={matchSetup.tossDecision ?? ''}
          onChange={(e) => onTossDecisionChange(e.target.value || null)}
          className="rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-slate-100 focus:outline-none"
        >
          <option value="">Elected…</option>
          <option value="bat">Bat</option>
          <option value="bowl">Bowl</option>
        </select>
      </div>

      <div className="hidden h-6 w-px bg-slate-800 sm:block" />

      <div className="flex items-center gap-1.5 text-slate-400">
        <span>Format:</span>
        {FORMAT_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => onOversLimitChange(preset.overs)}
            className={`rounded border px-1.5 py-1 text-xs font-medium ${
              matchSetup.oversLimit === preset.overs
                ? 'border-emerald-600 bg-emerald-500/10 text-emerald-300'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {preset.label}
          </button>
        ))}
        <input
          type="number"
          min="1"
          value={matchSetup.oversLimit ?? ''}
          onChange={(e) => onOversLimitChange(e.target.value ? Number(e.target.value) : null)}
          placeholder="Overs"
          title="Manual overs limit"
          className="w-16 rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-slate-100 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div className="hidden h-6 w-px bg-slate-800 sm:block" />

      <button
        type="button"
        onClick={onOpenSquadSetup}
        className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
      >
        Playing XI
      </button>

      <div className="hidden h-6 w-px bg-slate-800 sm:block" />

      {battingTeam ? (
        <div className="text-slate-300">
          <span className="font-semibold text-emerald-400">{battingTeam}</span> batting ·{' '}
          <span className="text-slate-500">{bowlingTeam} bowling</span> ·{' '}
          <span className="font-semibold">Innings {matchSetup.currentInnings}</span>
          {ballsLimit != null && <span className="text-slate-500"> ({matchSetup.oversLimit} ov)</span>}
        </div>
      ) : (
        <span className="text-amber-400">Set the toss to begin</span>
      )}

      {isSecondInnings && (
        <span className="rounded bg-sky-500/10 px-2 py-1 font-mono text-sky-300">
          Target {target} · Need {Math.max(needed, 0)} off{' '}
          {ballsRemaining != null ? `${ballsRemaining} balls` : `${formatOvers(ballsBowled)} ov`}
        </span>
      )}

      {(matchSetup.penaltyRuns.A > 0 || matchSetup.penaltyRuns.B > 0) && (
        <span className="rounded bg-fuchsia-500/10 px-2 py-1 font-mono text-fuchsia-300">
          Penalty runs banked:{' '}
          {matchSetup.penaltyRuns.A > 0 && `${matchSetup.teamA} +${matchSetup.penaltyRuns.A}`}
          {matchSetup.penaltyRuns.A > 0 && matchSetup.penaltyRuns.B > 0 && ' · '}
          {matchSetup.penaltyRuns.B > 0 && `${matchSetup.teamB} +${matchSetup.penaltyRuns.B}`}
        </span>
      )}

      <div className="ml-auto">
        <button
          type="button"
          onClick={onStartInnings2}
          disabled={!canStartInnings2}
          title={!canStartInnings2 ? 'Set the toss and finish innings 1 first' : undefined}
          className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
        >
          Start 2nd Innings →
        </button>
      </div>
    </div>
  )
}

export default MatchSetupBar
