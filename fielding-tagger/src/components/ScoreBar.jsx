import { useState } from 'react'
import { formatOvers, formatBowlerFigures } from '../utils/overs'

function pendingBallSummary(pendingScore) {
  if (!pendingScore) return null
  if (pendingScore.wicket) return 'Wicket'
  if (pendingScore.extra === 'wide') {
    return pendingScore.runs > 0 ? `Wide +${pendingScore.runs} = ${1 + pendingScore.runs}` : 'Wide = 1'
  }
  if (pendingScore.extra === 'noball') {
    return pendingScore.runs > 0 ? `No-ball +${pendingScore.runs} = ${1 + pendingScore.runs}` : 'No-ball = 1'
  }
  return `${pendingScore.runs} run${pendingScore.runs === 1 ? '' : 's'}`
}

function BatsmanSelect({ label, batsman, isOnStrike, battingPlayers, onNameChange }) {
  return (
    <div
      className={`flex items-center gap-1.5 rounded-md border px-2 py-1 ${
        isOnStrike ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-700 bg-slate-800/60'
      }`}
    >
      <span className={`text-sm ${isOnStrike ? 'text-emerald-400' : 'text-transparent'}`}>●</span>
      <select
        value={batsman.name}
        onChange={(e) => onNameChange(e.target.value)}
        className="w-24 bg-transparent text-sm font-medium text-slate-100 focus:outline-none"
      >
        <option value="" className="bg-slate-800">
          {label}
        </option>
        {battingPlayers.map((p) => (
          <option key={p.id} value={p.name} className="bg-slate-800">
            {p.name}
          </option>
        ))}
      </select>
      <span className="font-mono text-xs text-slate-400">
        {batsman.runs}({batsman.balls})
      </span>
    </div>
  )
}

function ScoreBar({
  matchScore,
  striker,
  nonStriker,
  battingPlayers,
  onStrikerNameChange,
  onNonStrikerNameChange,
  onSwapStrike,
  fielders,
  currentBowlerId,
  onBowlerChange,
  bowlerFigures,
  ballActive,
  pendingScore,
  onSelectRuns,
  onToggleExtra,
  onSelectWicket,
  onStartBall,
  onSaveBall,
  canSave,
  canUndo,
  onUndo,
  powerplay,
  onTogglePowerplay,
  onAwardPenalty,
}) {
  const [penaltyRuns, setPenaltyRuns] = useState(5)
  const isRunSelected = (n) => pendingScore?.runs === n && !pendingScore?.wicket
  const wicketBlocked = Boolean(pendingScore?.extra)
  const keypadBtn = (selected) =>
    `h-7 rounded-md text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
      selected ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
    }`
  const ppBtn = (selected) =>
    `h-7 w-9 rounded-md text-xs font-semibold transition-colors ${
      selected ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
    }`

  return (
    <div className="flex flex-col gap-2 border-b border-slate-800 bg-slate-900 px-4 py-2">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold tabular-nums text-slate-100">
            {matchScore.runs}/{matchScore.wickets}
          </span>
          <span className="text-xs text-slate-400">({formatOvers(matchScore.balls)} ov)</span>
        </div>

        <div className="hidden h-8 w-px bg-slate-700 sm:block" />

        <div className="flex items-center gap-2">
          <BatsmanSelect
            label="Striker"
            batsman={striker}
            isOnStrike
            battingPlayers={battingPlayers}
            onNameChange={onStrikerNameChange}
          />
          <BatsmanSelect
            label="Non-striker"
            batsman={nonStriker}
            isOnStrike={false}
            battingPlayers={battingPlayers}
            onNameChange={onNonStrikerNameChange}
          />
          <button
            type="button"
            onClick={onSwapStrike}
            title="Swap strike"
            className="rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700"
          >
            ⇄
          </button>
        </div>

        <div className="hidden h-8 w-px bg-slate-700 sm:block" />

        <div className="flex items-center gap-2">
          <select
            value={currentBowlerId ?? ''}
            onChange={(e) => onBowlerChange(e.target.value ? Number(e.target.value) : null)}
            className="rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-100 focus:outline-none"
          >
            <option value="">Select bowler…</option>
            {fielders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <span className="font-mono text-xs text-slate-400">
            {formatBowlerFigures(bowlerFigures[currentBowlerId])}
          </span>
        </div>

        <div className="hidden h-8 w-px bg-slate-700 sm:block" />

        <div className="flex items-center gap-1">
          {[0, 1, 2, 3, 4, 6].map((n) => (
            <button
              key={n}
              type="button"
              disabled={!ballActive}
              onClick={() => onSelectRuns(n)}
              className={`w-7 ${keypadBtn(isRunSelected(n))}`}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            disabled={!ballActive}
            onClick={() => onToggleExtra('wide')}
            title="Toggle wide — combine with a run button for byes run on the wide"
            className={`px-2 ${keypadBtn(pendingScore?.extra === 'wide')}`}
          >
            Wd
          </button>
          <button
            type="button"
            disabled={!ballActive}
            onClick={() => onToggleExtra('noball')}
            title="Toggle no-ball — combine with a run button for runs off the bat"
            className={`px-2 ${keypadBtn(pendingScore?.extra === 'noball')}`}
          >
            Nb
          </button>
          <button
            type="button"
            disabled={!ballActive || wicketBlocked}
            onClick={onSelectWicket}
            title={wicketBlocked ? 'No wicket given on a wide/no-ball (except run-out)' : undefined}
            className={`px-2 disabled:cursor-not-allowed disabled:opacity-30 ${
              pendingScore?.wicket ? 'bg-red-500 text-white' : 'bg-red-700 text-white hover:bg-red-600'
            } h-7 rounded-md text-xs font-semibold transition-colors`}
          >
            W
          </button>
          {ballActive && pendingScore && (
            <span className="ml-1 whitespace-nowrap font-mono text-xs text-amber-300">
              {pendingBallSummary(pendingScore)}
            </span>
          )}
        </div>

        <div className="hidden h-8 w-px bg-slate-700 sm:block" />

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title={canUndo ? 'Undo the last saved ball' : 'No balls to undo'}
            className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
          >
            ↺ Undo
          </button>
          <button
            type="button"
            onClick={onStartBall}
            disabled={ballActive}
            className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-30"
          >
            ▶ Start Ball
          </button>
          <button
            type="button"
            onClick={onSaveBall}
            disabled={!canSave}
            title={!canSave ? 'Start a ball, place the wagon wheel marker, and select a score + fielding outcome first' : undefined}
            className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-30"
          >
            ✓ Save Ball
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-500">Powerplay:</span>
          {['PP1', 'PP2', 'PP3'].map((phase) => (
            <button
              key={phase}
              type="button"
              onClick={() => onTogglePowerplay(phase)}
              className={ppBtn(powerplay === phase)}
            >
              {phase}
            </button>
          ))}
        </div>

        <div className="hidden h-6 w-px bg-slate-800 sm:block" />

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-500">Penalty runs:</span>
          <input
            type="number"
            min="1"
            value={penaltyRuns}
            onChange={(e) => setPenaltyRuns(Number(e.target.value))}
            className="w-12 rounded border border-slate-700 bg-slate-800 px-1.5 py-1 text-center text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onAwardPenalty(penaltyRuns, 'batting')}
            className="rounded-md border border-emerald-700 bg-emerald-900/40 px-2 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-900/70"
          >
            → Batting side
          </button>
          <button
            type="button"
            onClick={() => onAwardPenalty(penaltyRuns, 'bowling')}
            className="rounded-md border border-fuchsia-700 bg-fuchsia-900/40 px-2 py-1 text-xs font-medium text-fuchsia-300 hover:bg-fuchsia-900/70"
          >
            → Bowling side
          </button>
        </div>
      </div>
    </div>
  )
}

export default ScoreBar
