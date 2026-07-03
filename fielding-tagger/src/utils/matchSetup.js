// Teams are tracked by fixed key ('A'|'B') everywhere except display — team
// name strings are user-editable and shouldn't be used as identifiers.
export function firstInningsBattingKey(setup) {
  if (!setup.tossWinner || !setup.tossDecision) return null
  if (setup.tossDecision === 'bat') return setup.tossWinner
  return setup.tossWinner === 'A' ? 'B' : 'A'
}

export function currentBattingKey(setup) {
  const first = firstInningsBattingKey(setup)
  if (!first) return null
  if (setup.currentInnings === 1) return first
  return first === 'A' ? 'B' : 'A'
}

export function currentBowlingKey(setup) {
  const batting = currentBattingKey(setup)
  if (!batting) return null
  return batting === 'A' ? 'B' : 'A'
}

export function teamName(setup, key) {
  return key === 'A' ? setup.teamA : setup.teamB
}

export function currentBattingTeam(setup) {
  const key = currentBattingKey(setup)
  return key ? teamName(setup, key) : null
}

export function currentBowlingTeam(setup) {
  const key = currentBowlingKey(setup)
  return key ? teamName(setup, key) : null
}
