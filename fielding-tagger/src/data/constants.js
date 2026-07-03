// Grouped to mirror a standard pro-scorer fielding event sheet: each row
// pairs the "good" outcome on the left with its "error/harder" counterpart
// on the right. `color` is the solid ActionPanel button treatment; `badge`
// is the light EventLog/Dashboard pill treatment — both written as literal
// Tailwind classes (not built from variables) so the JIT scanner picks them up.
export const OUTCOME_CATEGORIES = [
  {
    name: 'Ground Fielding',
    pairs: [
      [
        { id: 'ground-field', label: 'Ground Field', color: 'bg-emerald-600 hover:bg-emerald-500', badge: 'bg-emerald-500/15 text-emerald-400' },
        { id: 'ground-field-hard', label: 'Ground Field – Hard', color: 'bg-emerald-700 hover:bg-emerald-600', badge: 'bg-emerald-500/15 text-emerald-400' },
      ],
      [
        { id: 'ground-field-error', label: 'Ground Field Error', color: 'bg-red-600 hover:bg-red-500', badge: 'bg-red-500/15 text-red-400' },
        { id: 'ground-field-error-hard', label: 'Ground Field Error – Hard', color: 'bg-red-700 hover:bg-red-600', badge: 'bg-red-500/15 text-red-400' },
      ],
      [
        { id: 'dive-stop', label: 'Dive Stop', color: 'bg-emerald-600 hover:bg-emerald-500', badge: 'bg-emerald-500/15 text-emerald-400' },
        { id: 'dive-miss', label: 'Dive Miss', color: 'bg-red-600 hover:bg-red-500', badge: 'bg-red-500/15 text-red-400' },
      ],
    ],
  },
  {
    name: 'Support & Throw',
    pairs: [
      [
        { id: 'support', label: 'Support', color: 'bg-sky-600 hover:bg-sky-500', badge: 'bg-sky-500/15 text-sky-400' },
        { id: 'keeper-error', label: 'Keeper Error', color: 'bg-red-600 hover:bg-red-500', badge: 'bg-red-500/15 text-red-400' },
      ],
      [
        { id: 'throw-hit', label: 'Throw at Stumps – Hit', color: 'bg-emerald-600 hover:bg-emerald-500', badge: 'bg-emerald-500/15 text-emerald-400' },
        { id: 'throw-miss', label: 'Throw at Stumps – Miss', color: 'bg-amber-600 hover:bg-amber-500', badge: 'bg-amber-500/15 text-amber-400' },
      ],
      [
        { id: 'throw-not-required', label: 'Throw Not Required', color: 'bg-slate-600 hover:bg-slate-500', badge: 'bg-slate-600/30 text-slate-300' },
        { id: 'poor-return', label: 'Poor Return', color: 'bg-amber-600 hover:bg-amber-500', badge: 'bg-amber-500/15 text-amber-400' },
      ],
    ],
  },
  {
    name: 'Catching',
    pairs: [
      [
        { id: 'catch-easy', label: 'Catch Easy', color: 'bg-emerald-600 hover:bg-emerald-500', badge: 'bg-emerald-500/15 text-emerald-400' },
        { id: 'drop-easy', label: 'Drop Catch Easy', color: 'bg-red-600 hover:bg-red-500', badge: 'bg-red-500/15 text-red-400' },
      ],
      [
        { id: 'catch-medium', label: 'Catch Medium', color: 'bg-emerald-600 hover:bg-emerald-500', badge: 'bg-emerald-500/15 text-emerald-400' },
        { id: 'drop-medium', label: 'Drop Catch Medium', color: 'bg-red-600 hover:bg-red-500', badge: 'bg-red-500/15 text-red-400' },
      ],
      [
        { id: 'catch-hard', label: 'Catch Hard', color: 'bg-emerald-600 hover:bg-emerald-500', badge: 'bg-emerald-500/15 text-emerald-400' },
        { id: 'drop-hard', label: 'Drop Catch Hard', color: 'bg-red-600 hover:bg-red-500', badge: 'bg-red-500/15 text-red-400' },
      ],
    ],
  },
  {
    name: 'Chances',
    pairs: [
      [
        { id: 'run-out-chance', label: 'Run Out Chance', color: 'bg-fuchsia-600 hover:bg-fuchsia-500', badge: 'bg-fuchsia-500/15 text-fuchsia-400' },
        { id: 'stumping-chance', label: 'Stumping Chance', color: 'bg-fuchsia-600 hover:bg-fuchsia-500', badge: 'bg-fuchsia-500/15 text-fuchsia-400' },
      ],
    ],
  },
]

export const OUTCOME_TYPES = OUTCOME_CATEGORIES.flatMap((category) => category.pairs.flat())

export function outcomeBadgeClass(outcomeId) {
  return OUTCOME_TYPES.find((o) => o.id === outcomeId)?.badge ?? 'bg-slate-700 text-slate-200'
}
