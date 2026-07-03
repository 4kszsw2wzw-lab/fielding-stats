export function formatOvers(balls) {
  const overs = Math.floor(balls / 6)
  const remainder = balls % 6
  return `${overs}.${remainder}`
}

export function formatBowlerFigures(figures) {
  if (!figures) return '0.0-0-0'
  return `${formatOvers(figures.balls)}-${figures.runs}-${figures.wickets}`
}
