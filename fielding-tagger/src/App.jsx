import { useEffect, useMemo, useState } from 'react'
import FielderGrid from './components/FielderGrid'
import CricketGround from './components/CricketGround'
import ActionPanel from './components/ActionPanel'
import ScoreBar from './components/ScoreBar'
import MatchSetupBar from './components/MatchSetupBar'
import SquadSetupModal from './components/SquadSetupModal'
import FielderDashboard from './components/FielderDashboard'
import { TEAM_A_SQUAD, TEAM_B_SQUAD, buildFieldingXI } from './data/teams'
import { currentBattingKey, currentBowlingKey } from './utils/matchSetup'

const EMPTY_BATSMAN = { name: '', runs: 0, balls: 0 }
const EMPTY_MATCH_STATE = {
  runs: 0,
  wickets: 0,
  balls: 0,
  striker: EMPTY_BATSMAN,
  nonStriker: EMPTY_BATSMAN,
  currentBowlerId: null,
  bowlerFigures: {},
}

const DEFAULT_FIELD_STORAGE_KEY = 'fielding-tagger:default-field'
const EVENTS_STORAGE_KEY = 'fielding-tagger:events'

const DEFAULT_TEAM_A_XI = TEAM_A_SQUAD.slice(0, 11).map((p) => p.id)
const DEFAULT_TEAM_B_XI = TEAM_B_SQUAD.slice(0, 11).map((p) => p.id)

function loadSavedEvents() {
  try {
    const raw = JSON.parse(localStorage.getItem(EVENTS_STORAGE_KEY))
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

function loadSavedField() {
  try {
    const raw = JSON.parse(localStorage.getItem(DEFAULT_FIELD_STORAGE_KEY))
    if (!raw) return { positions: {}, bowlingEnd: 'top' }
    return {
      positions: raw.positions && typeof raw.positions === 'object' ? raw.positions : {},
      bowlingEnd: raw.bowlingEnd === 'bottom' ? 'bottom' : 'top',
    }
  } catch {
    return { positions: {}, bowlingEnd: 'top' }
  }
}

function rotate180(position) {
  return { x: Number((100 - position.x).toFixed(2)), y: Number((100 - position.y).toFixed(2)) }
}

function App() {
  const [selectedFielderId, setSelectedFielderId] = useState(null)
  const [marker, setMarker] = useState(null)
  const [runs, setRuns] = useState(0)
  const [events, setEvents] = useState(loadSavedEvents)
  const [fielderPositions, setFielderPositions] = useState(() => loadSavedField().positions)
  const [bowlingEnd, setBowlingEnd] = useState(() => loadSavedField().bowlingEnd)
  const [defaultFieldSaved, setDefaultFieldSaved] = useState(false)
  const [dashboardOpen, setDashboardOpen] = useState(false)
  const [squadModalOpen, setSquadModalOpen] = useState(false)

  const [matchSetup, setMatchSetup] = useState({
    teamA: 'Team A',
    teamB: 'Team B',
    tossWinner: null,
    tossDecision: null,
    oversLimit: null,
    currentInnings: 1,
    innings1Result: null,
    penaltyRuns: { A: 0, B: 0 },
  })
  const [teamAXI, setTeamAXI] = useState(DEFAULT_TEAM_A_XI)
  const [teamBXI, setTeamBXI] = useState(DEFAULT_TEAM_B_XI)
  const [powerplay, setPowerplay] = useState(null)

  // Ball lifecycle: Start Ball arms the wagon-wheel marker + scoring keypad +
  // outcome buttons; nothing is recorded until Save Ball commits all three
  // (score, wagon wheel position, fielding outcome) together atomically.
  const [ballActive, setBallActive] = useState(false)
  const [pendingScore, setPendingScore] = useState(null)
  const [pendingOutcome, setPendingOutcome] = useState(null)

  // Snapshots of {matchState, events} captured before each Save Ball commit,
  // so Undo can step back through as many balls as needed.
  const [history, setHistory] = useState([])

  useEffect(() => {
    localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events))
  }, [events])

  // Consolidated into one state object so every scoring action (runs, wicket,
  // strike swap, over completion) reads and writes atomically via a single
  // functional update — avoids stale-closure corruption when clicks land in
  // the same React batch (e.g. fast double-clicks).
  const [matchState, setMatchState] = useState(EMPTY_MATCH_STATE)

  const battingKey = currentBattingKey(matchSetup)
  const bowlingKey = currentBowlingKey(matchSetup)

  const bowlingSquad = bowlingKey === 'A' ? TEAM_A_SQUAD : bowlingKey === 'B' ? TEAM_B_SQUAD : []
  const bowlingXIIds = bowlingKey === 'A' ? teamAXI : bowlingKey === 'B' ? teamBXI : []
  const fieldingXI = useMemo(
    () => buildFieldingXI(bowlingSquad, bowlingXIIds),
    [bowlingSquad, bowlingXIIds],
  )
  const resolvedFielderPositions = useMemo(
    () =>
      Object.fromEntries(
        fieldingXI.map((f) => [f.id, fielderPositions[f.id] ?? { x: f.defaultX, y: f.defaultY }]),
      ),
    [fieldingXI, fielderPositions],
  )

  const battingSquad = battingKey === 'A' ? TEAM_A_SQUAD : battingKey === 'B' ? TEAM_B_SQUAD : []
  const battingXIIds = battingKey === 'A' ? teamAXI : battingKey === 'B' ? teamBXI : []
  const battingPlayers = battingXIIds
    .map((id) => battingSquad.find((p) => p.id === id))
    .filter(Boolean)

  const allSquadPlayers = useMemo(() => [...TEAM_A_SQUAD, ...TEAM_B_SQUAD], [])

  const activeFielder = useMemo(
    () => fieldingXI.find((f) => f.id === selectedFielderId) ?? null,
    [fieldingXI, selectedFielderId],
  )

  const canSave = Boolean(ballActive && activeFielder && marker && pendingOutcome && pendingScore)

  const handleGroundClick = (point) => {
    if (!ballActive) return
    setMarker(point)
  }

  const handleStartBall = () => {
    setBallActive(true)
    setMarker(null)
    setPendingScore({ runs: 0, extra: null, wicket: false })
    setPendingOutcome(null)
    setRuns(0)
  }

  const handleSelectRuns = (n) => {
    if (!ballActive) return
    setPendingScore((prev) => ({ ...prev, runs: n, wicket: false }))
  }

  // Wide/no-ball are toggles so bat runs can combine with them (e.g. no-ball + 4).
  const handleToggleExtra = (type) => {
    if (!ballActive) return
    setPendingScore((prev) => ({
      ...prev,
      extra: prev.extra === type ? null : type,
      wicket: false,
    }))
  }

  // No dismissal is given on a wide or no-ball except a run-out, which this
  // app doesn't model as a separate dismissal type — so Wicket is simply
  // unavailable while an extra is selected.
  const handleSelectWicket = () => {
    if (!ballActive) return
    setPendingScore((prev) => {
      if (prev.extra) return prev
      return { runs: 0, extra: null, wicket: true }
    })
  }

  const handleSelectOutcome = (outcome) => {
    if (!ballActive) return
    setPendingOutcome(outcome)
  }

  const handleFielderMove = (fielderId, position) => {
    setFielderPositions((prev) => ({ ...prev, [fielderId]: position }))
    setDefaultFieldSaved(false)
  }

  const handleSaveDefaultField = () => {
    localStorage.setItem(
      DEFAULT_FIELD_STORAGE_KEY,
      JSON.stringify({ positions: fielderPositions, bowlingEnd }),
    )
    setDefaultFieldSaved(true)
  }

  const handleSwitchBowlingEnd = () => {
    setBowlingEnd((prev) => (prev === 'top' ? 'bottom' : 'top'))
    setFielderPositions((prev) =>
      Object.fromEntries(Object.entries(prev).map(([id, pos]) => [id, rotate180(pos)])),
    )
    setDefaultFieldSaved(false)
  }

  const handleResetToDefaultField = () => {
    const saved = loadSavedField()
    setFielderPositions(saved.positions)
    setBowlingEnd(saved.bowlingEnd)
    setDefaultFieldSaved(true)
  }

  const handleTeamNameChange = (team, name) => {
    setMatchSetup((prev) => ({ ...prev, [team === 'A' ? 'teamA' : 'teamB']: name }))
  }

  const handleTossWinnerChange = (winner) => {
    setMatchSetup((prev) => ({ ...prev, tossWinner: winner }))
  }

  const handleTossDecisionChange = (decision) => {
    setMatchSetup((prev) => ({ ...prev, tossDecision: decision }))
  }

  const handleOversLimitChange = (limit) => {
    setMatchSetup((prev) => ({ ...prev, oversLimit: limit }))
  }

  // Penalty runs to the batting side land directly in the live innings score.
  // Penalty runs to the bowling side aren't part of this innings' total — they
  // bank against that team for whenever they come out to bat, shown next to
  // their name in the match setup bar.
  const handleAwardPenalty = (runsAwarded, side) => {
    if (!runsAwarded || runsAwarded <= 0) return
    setHistory((prev) => [...prev, { matchState, events, matchSetup }])
    if (side === 'batting') {
      if (!battingKey) return
      setMatchState((prev) => ({ ...prev, runs: prev.runs + runsAwarded }))
      setMatchSetup((prev) => ({
        ...prev,
        penaltyRuns: { ...prev.penaltyRuns, [battingKey]: prev.penaltyRuns[battingKey] + runsAwarded },
      }))
    } else {
      if (!bowlingKey) return
      setMatchSetup((prev) => ({
        ...prev,
        penaltyRuns: { ...prev.penaltyRuns, [bowlingKey]: prev.penaltyRuns[bowlingKey] + runsAwarded },
      }))
    }
  }

  const toggleXIPlayer = (setXI) => (playerId) => {
    setXI((prev) => {
      if (prev.includes(playerId)) return prev.filter((id) => id !== playerId)
      if (prev.length >= 11) return prev
      return [...prev, playerId]
    })
  }
  const handleToggleTeamAPlayer = toggleXIPlayer(setTeamAXI)
  const handleToggleTeamBPlayer = toggleXIPlayer(setTeamBXI)

  const canStartInnings2 = Boolean(
    matchSetup.currentInnings === 1 && matchSetup.tossWinner && matchSetup.tossDecision && !ballActive,
  )

  const handleStartInnings2 = () => {
    if (!canStartInnings2) return
    setMatchSetup((prev) => ({
      ...prev,
      currentInnings: 2,
      innings1Result: { runs: matchState.runs, wickets: matchState.wickets, balls: matchState.balls },
    }))
    setMatchState(EMPTY_MATCH_STATE)
    setHistory([])
    setPowerplay(null)
    setSelectedFielderId(null)
  }

  const handleTogglePowerplay = (phase) => {
    setPowerplay((prev) => (prev === phase ? null : phase))
  }

  const addBowlerFigures = (prev, { runsConceded = 0, wicket = false, ballBowled = false }) => {
    if (prev.currentBowlerId == null) return prev.bowlerFigures
    const existing = prev.bowlerFigures[prev.currentBowlerId] ?? { balls: 0, runs: 0, wickets: 0 }
    return {
      ...prev.bowlerFigures,
      [prev.currentBowlerId]: {
        balls: existing.balls + (ballBowled ? 1 : 0),
        runs: existing.runs + runsConceded,
        wickets: existing.wickets + (wicket ? 1 : 0),
      },
    }
  }

  const handleScoreRuns = (n) => {
    setMatchState((prev) => {
      const newBalls = prev.balls + 1
      const overJustCompleted = newBalls % 6 === 0
      const oddRuns = n % 2 === 1
      const netSwap = oddRuns !== overJustCompleted

      const updatedStriker = { ...prev.striker, runs: prev.striker.runs + n, balls: prev.striker.balls + 1 }
      const nextStriker = netSwap ? prev.nonStriker : updatedStriker
      const nextNonStriker = netSwap ? updatedStriker : prev.nonStriker

      return {
        ...prev,
        runs: prev.runs + n,
        balls: newBalls,
        striker: nextStriker,
        nonStriker: nextNonStriker,
        bowlerFigures: addBowlerFigures(prev, { runsConceded: n, ballBowled: true }),
        currentBowlerId: overJustCompleted ? null : prev.currentBowlerId,
      }
    })
  }

  const handleWicket = () => {
    setMatchState((prev) => {
      const newBalls = prev.balls + 1
      const overJustCompleted = newBalls % 6 === 0
      // Ends swap for the new over: the incoming non-striker takes strike,
      // the new batsman starts at the non-striker's end.
      const nextStriker = overJustCompleted ? prev.nonStriker : EMPTY_BATSMAN
      const nextNonStriker = overJustCompleted ? EMPTY_BATSMAN : prev.nonStriker

      return {
        ...prev,
        wickets: prev.wickets + 1,
        balls: newBalls,
        striker: nextStriker,
        nonStriker: nextNonStriker,
        bowlerFigures: addBowlerFigures(prev, { wicket: true, ballBowled: true }),
        currentBowlerId: overJustCompleted ? null : prev.currentBowlerId,
      }
    })
  }

  // Runs completed on a wide are byes (not credited to the striker), but the
  // batsmen can still run between wickets, so strike rotates on odd runs.
  const handleWide = (extraRuns = 0) => {
    setMatchState((prev) => {
      const oddRuns = extraRuns % 2 === 1
      return {
        ...prev,
        runs: prev.runs + 1 + extraRuns,
        striker: oddRuns ? prev.nonStriker : prev.striker,
        nonStriker: oddRuns ? prev.striker : prev.nonStriker,
        bowlerFigures: addBowlerFigures(prev, { runsConceded: 1 + extraRuns }),
      }
    })
  }

  // Runs off the bat on a no-ball ARE credited to the striker (they hit it),
  // on top of the automatic 1-run no-ball penalty. Doesn't count as a legal
  // ball faced, matching common scoring convention.
  const handleNoBall = (batRuns = 0) => {
    setMatchState((prev) => {
      const oddRuns = batRuns % 2 === 1
      const updatedStriker =
        batRuns > 0 ? { ...prev.striker, runs: prev.striker.runs + batRuns } : prev.striker
      return {
        ...prev,
        runs: prev.runs + 1 + batRuns,
        striker: oddRuns ? prev.nonStriker : updatedStriker,
        nonStriker: oddRuns ? updatedStriker : prev.nonStriker,
        bowlerFigures: addBowlerFigures(prev, { runsConceded: 1 + batRuns }),
      }
    })
  }

  const handleSwapStrike = () => {
    setMatchState((prev) => ({ ...prev, striker: prev.nonStriker, nonStriker: prev.striker }))
  }

  const handleStrikerNameChange = (name) => {
    setMatchState((prev) => ({ ...prev, striker: { ...prev.striker, name } }))
  }

  const handleNonStrikerNameChange = (name) => {
    setMatchState((prev) => ({ ...prev, nonStriker: { ...prev.nonStriker, name } }))
  }

  const handleBowlerChange = (fielderId) => {
    setMatchState((prev) => ({ ...prev, currentBowlerId: fielderId }))
  }

  const handleSaveBall = () => {
    if (!canSave) return

    // Snapshot pre-ball state so Undo can restore it later.
    setHistory((prev) => [...prev, { matchState, events, matchSetup }])

    // 1. Record the fielding event (drives the wagon wheel history + dashboard).
    setEvents((prev) => {
      const nextId = prev.length ? Math.max(...prev.map((e) => e.id)) + 1 : 1
      const newEvent = {
        id: nextId,
        fielderName: activeFielder.name,
        outcomeId: pendingOutcome.id,
        outcomeLabel: pendingOutcome.label,
        runs,
        x: marker.x,
        y: marker.y,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      }
      return [newEvent, ...prev]
    })

    // 2. Apply the ball's score to the match/striker/bowler state.
    if (pendingScore.wicket) handleWicket()
    else if (pendingScore.extra === 'wide') handleWide(pendingScore.runs)
    else if (pendingScore.extra === 'noball') handleNoBall(pendingScore.runs)
    else handleScoreRuns(pendingScore.runs)

    // 3. Reset for the next ball — the wagon wheel marker does not linger.
    setMarker(null)
    setRuns(0)
    setPendingOutcome(null)
    setPendingScore(null)
    setBallActive(false)
  }

  const canUndo = history.length > 0

  const handleUndo = () => {
    if (!canUndo) return
    const last = history[history.length - 1]
    setMatchState(last.matchState)
    setEvents(last.events)
    setMatchSetup(last.matchSetup)
    setHistory((prev) => prev.slice(0, -1))
    setBallActive(false)
    setPendingScore(null)
    setPendingOutcome(null)
    setMarker(null)
    setRuns(0)
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900 px-4">
        <h1 className="text-base font-bold tracking-tight">
          Cricket Fielding Tagger
        </h1>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">{events.length} events tagged</span>
          <button
            type="button"
            onClick={() => setDashboardOpen(true)}
            className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            Fielder Dashboard
          </button>
        </div>
      </header>

      <MatchSetupBar
        matchSetup={matchSetup}
        matchState={matchState}
        onTeamNameChange={handleTeamNameChange}
        onTossWinnerChange={handleTossWinnerChange}
        onTossDecisionChange={handleTossDecisionChange}
        onOversLimitChange={handleOversLimitChange}
        onStartInnings2={handleStartInnings2}
        canStartInnings2={canStartInnings2}
        onOpenSquadSetup={() => setSquadModalOpen(true)}
      />

      <ScoreBar
        matchScore={matchState}
        striker={matchState.striker}
        nonStriker={matchState.nonStriker}
        battingPlayers={battingPlayers}
        onStrikerNameChange={handleStrikerNameChange}
        onNonStrikerNameChange={handleNonStrikerNameChange}
        onSwapStrike={handleSwapStrike}
        fielders={fieldingXI}
        currentBowlerId={matchState.currentBowlerId}
        onBowlerChange={handleBowlerChange}
        bowlerFigures={matchState.bowlerFigures}
        ballActive={ballActive}
        pendingScore={pendingScore}
        onSelectRuns={handleSelectRuns}
        onToggleExtra={handleToggleExtra}
        onSelectWicket={handleSelectWicket}
        onStartBall={handleStartBall}
        onSaveBall={handleSaveBall}
        canSave={canSave}
        canUndo={canUndo}
        onUndo={handleUndo}
        powerplay={powerplay}
        onTogglePowerplay={handleTogglePowerplay}
        onAwardPenalty={handleAwardPenalty}
      />

      <main className="grid min-h-0 flex-1 grid-cols-[260px_1fr_320px]">
        <FielderGrid
          fielders={fieldingXI}
          selectedFielderId={selectedFielderId}
          onSelectFielder={setSelectedFielderId}
        />

        <CricketGround
          marker={marker}
          onGroundClick={handleGroundClick}
          activeFielder={activeFielder}
          fielders={fieldingXI}
          fielderPositions={resolvedFielderPositions}
          selectedFielderId={selectedFielderId}
          onSelectFielder={setSelectedFielderId}
          onFielderMove={handleFielderMove}
          onSaveDefaultField={handleSaveDefaultField}
          onResetToDefaultField={handleResetToDefaultField}
          defaultFieldSaved={defaultFieldSaved}
          bowlingEnd={bowlingEnd}
          onSwitchBowlingEnd={handleSwitchBowlingEnd}
          ballActive={ballActive}
        />

        <ActionPanel
          ballActive={ballActive}
          pendingOutcomeId={pendingOutcome?.id ?? null}
          onSelectOutcome={handleSelectOutcome}
          runs={runs}
          onRunsChange={setRuns}
          events={events}
        />
      </main>

      <FielderDashboard
        open={dashboardOpen}
        onClose={() => setDashboardOpen(false)}
        fielders={allSquadPlayers}
        events={events}
      />

      <SquadSetupModal
        open={squadModalOpen}
        onClose={() => setSquadModalOpen(false)}
        teamAName={matchSetup.teamA}
        teamBName={matchSetup.teamB}
        teamASquad={TEAM_A_SQUAD}
        teamBSquad={TEAM_B_SQUAD}
        teamAXI={teamAXI}
        teamBXI={teamBXI}
        onToggleTeamAPlayer={handleToggleTeamAPlayer}
        onToggleTeamBPlayer={handleToggleTeamBPlayer}
      />
    </div>
  )
}

export default App
