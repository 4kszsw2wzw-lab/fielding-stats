const MAX_RUNS = 6

// Diverging scale: red = runs conceded, gray = neutral, green = runs saved.
export function runsToColor(runs) {
  if (runs === 0) return '#94a3b8'
  const magnitude = Math.min(Math.abs(runs), MAX_RUNS) / MAX_RUNS
  const lightness = 68 - magnitude * 33
  const hue = runs > 0 ? 152 : 0
  return `hsl(${hue}, 75%, ${lightness}%)`
}
