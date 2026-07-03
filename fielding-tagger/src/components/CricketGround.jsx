import { useRef } from 'react'
import FieldFielderIcon from './FieldFielderIcon'

const CENTER = 50
const BOUNDARY_R = 48
const CIRCLE_30YD_R = 30

function distanceFromCenter(x, y) {
  const dx = x - CENTER
  const dy = y - CENTER
  return Math.sqrt(dx * dx + dy * dy)
}

function CricketGround({
  marker,
  onGroundClick,
  activeFielder,
  fielders,
  fielderPositions,
  selectedFielderId,
  onSelectFielder,
  onFielderMove,
  onSaveDefaultField,
  onResetToDefaultField,
  defaultFieldSaved,
  bowlingEnd,
  onSwitchBowlingEnd,
  ballActive,
}) {
  const containerRef = useRef(null)
  // With the standard layout, off side sits on the right when bowling from the top end.
  const offSideIsRight = bowlingEnd === 'top'
  const bowlingEndY = bowlingEnd === 'top' ? CENTER - 9.6 : CENTER + 9.6
  const strikerEndY = bowlingEnd === 'top' ? CENTER + 9.6 : CENTER - 9.6

  const handleClick = (event) => {
    if (!ballActive) return

    const svg = event.currentTarget
    const rect = svg.getBoundingClientRect()
    const xPct = ((event.clientX - rect.left) / rect.width) * 100
    const yPct = ((event.clientY - rect.top) / rect.height) * 100

    // Ignore clicks that land outside the boundary rope (the "grass")
    if (distanceFromCenter(xPct, yPct) > BOUNDARY_R) return

    onGroundClick({
      x: Number(xPct.toFixed(2)),
      y: Number(yPct.toFixed(2)),
    })
  }

  return (
    <div className="flex h-full w-full flex-col bg-slate-950">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Ground <span className="normal-case text-slate-500">· drag icons to set the field</span>
        </h2>
        <div className="flex items-center gap-3">
          <p className="text-xs text-slate-400">
            {!ballActive ? (
              <span className="text-amber-400">Click Start Ball to activate the wagon wheel</span>
            ) : activeFielder ? (
              <span>
                Tagging for{' '}
                <span className="font-semibold text-emerald-400">{activeFielder.name}</span>
              </span>
            ) : (
              <span className="text-amber-400">Select a fielder to begin tagging</span>
            )}
          </p>
          <button
            type="button"
            onClick={onSwitchBowlingEnd}
            className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
            title="Rotates the field 180° and flips Off/Leg side"
          >
            ⇄ Bowling: {bowlingEnd === 'top' ? 'Top' : 'Bottom'} End
          </button>
          <button
            type="button"
            onClick={onResetToDefaultField}
            className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
            title="Snaps every fielder back to the saved default field"
          >
            Reset to Default
          </button>
          <button
            type="button"
            onClick={onSaveDefaultField}
            className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            {defaultFieldSaved ? 'Saved ✓' : 'Save as Default'}
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-4">
        <div ref={containerRef} className="relative aspect-square w-full max-w-[720px]">
          <svg
            viewBox="0 0 100 100"
            onClick={handleClick}
            className={`h-full w-full select-none rounded-full shadow-2xl ${
              ballActive ? 'cursor-crosshair' : 'cursor-not-allowed opacity-80'
            }`}
          >
            <defs>
              <radialGradient id="grassGrad" cx="50%" cy="45%" r="75%">
                <stop offset="0%" stopColor="#3f9142" />
                <stop offset="70%" stopColor="#2f7a35" />
                <stop offset="100%" stopColor="#245f29" />
              </radialGradient>
            </defs>

            {/* Outfield / grass, bounded by the boundary rope */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={BOUNDARY_R}
              fill="url(#grassGrad)"
              stroke="#f8fafc"
              strokeWidth="0.7"
            />

            {/* Mown grass rings for a top-down turf look */}
            {[42, 34, 26, 18].map((r) => (
              <circle
                key={r}
                cx={CENTER}
                cy={CENTER}
                r={r}
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.06"
                strokeWidth="3.6"
              />
            ))}

            {/* 30-yard circle */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={CIRCLE_30YD_R}
              fill="none"
              stroke="#f8fafc"
              strokeWidth="0.45"
              strokeDasharray="1.2,1"
              opacity="0.85"
            />

            {/* Pitch */}
            <rect
              x={CENTER - 2.2}
              y={CENTER - 11}
              width="4.4"
              height="22"
              fill="#d8c290"
              stroke="#8a7648"
              strokeWidth="0.25"
            />
            {/* Popping creases */}
            <line x1={CENTER - 3.4} y1={CENTER - 8.5} x2={CENTER + 3.4} y2={CENTER - 8.5} stroke="#f8fafc" strokeWidth="0.3" />
            <line x1={CENTER - 3.4} y1={CENTER + 8.5} x2={CENTER + 3.4} y2={CENTER + 8.5} stroke="#f8fafc" strokeWidth="0.3" />
            {/* Stumps — amber marks the current bowling end */}
            <circle cx={CENTER} cy={bowlingEndY} r="0.5" fill="#fbbf24" stroke="#78350f" strokeWidth="0.2" />
            <circle cx={CENTER} cy={strikerEndY} r="0.35" fill="#f8fafc" />

            {/* End labels */}
            <text
              x={CENTER}
              y={bowlingEndY + (bowlingEnd === 'top' ? -2.2 : 4.2)}
              textAnchor="middle"
              fontSize="2.2"
              fontWeight="700"
              fill="#fbbf24"
              style={{ letterSpacing: '0.03em' }}
            >
              BOWLING END
            </text>
            <text
              x={CENTER}
              y={strikerEndY + (bowlingEnd === 'top' ? 4.2 : -2.2)}
              textAnchor="middle"
              fontSize="2"
              fontWeight="600"
              fill="#e2e8f0"
              opacity="0.8"
            >
              STRIKER'S END
            </text>

            {/* Off side / leg side watermark */}
            <text
              x={offSideIsRight ? 74 : 26}
              y={50}
              textAnchor="middle"
              fontSize="4.2"
              fontWeight="800"
              fill="#f8fafc"
              opacity="0.16"
              style={{ letterSpacing: '0.08em' }}
            >
              OFF SIDE
            </text>
            <text
              x={offSideIsRight ? 26 : 74}
              y={50}
              textAnchor="middle"
              fontSize="4.2"
              fontWeight="800"
              fill="#f8fafc"
              opacity="0.16"
              style={{ letterSpacing: '0.08em' }}
            >
              LEG SIDE
            </text>

            {/* Center marker */}
            <circle cx={CENTER} cy={CENTER} r="0.4" fill="#f8fafc" opacity="0.6" />

            {marker && (
              <g>
                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r="3"
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="0.6"
                  className="animate-ping"
                  style={{ transformOrigin: `${marker.x}px ${marker.y}px` }}
                />
                <circle cx={marker.x} cy={marker.y} r="1.6" fill="#fbbf24" stroke="#78350f" strokeWidth="0.4" />
              </g>
            )}
          </svg>

          {fielders.map((fielder) => (
            <FieldFielderIcon
              key={fielder.id}
              fielder={fielder}
              position={fielderPositions[fielder.id]}
              isSelected={fielder.id === selectedFielderId}
              onSelect={onSelectFielder}
              onMove={onFielderMove}
              containerRef={containerRef}
            />
          ))}

          {marker && (
            <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-md bg-slate-900/90 px-3 py-1 text-xs font-mono text-amber-300 shadow border border-slate-700">
              x: {marker.x}% · y: {marker.y}%
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CricketGround
