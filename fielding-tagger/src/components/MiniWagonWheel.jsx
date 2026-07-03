import { runsToColor } from '../utils/wagonWheelColor'

const CENTER = 50
const BOUNDARY_R = 48
const ORIGIN = { x: CENTER, y: CENTER + 8.5 }

function MiniWagonWheel({ events }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full rounded-full shadow-inner">
      <circle cx={CENTER} cy={CENTER} r={BOUNDARY_R} fill="#2f7a35" stroke="#f8fafc" strokeWidth="0.7" />
      <circle
        cx={CENTER}
        cy={CENTER}
        r="30"
        fill="none"
        stroke="#f8fafc"
        strokeWidth="0.4"
        strokeDasharray="1.2,1"
        opacity="0.6"
      />
      <rect x={CENTER - 2.2} y={CENTER - 11} width="4.4" height="22" fill="#d8c290" stroke="#8a7648" strokeWidth="0.25" />

      {events.map((event) => (
        <g key={event.id}>
          <line
            x1={ORIGIN.x}
            y1={ORIGIN.y}
            x2={event.x}
            y2={event.y}
            stroke={runsToColor(event.runs)}
            strokeWidth="0.4"
            strokeLinecap="round"
            opacity="0.8"
          />
          <circle cx={event.x} cy={event.y} r="1" fill={runsToColor(event.runs)} />
        </g>
      ))}
    </svg>
  )
}

export default MiniWagonWheel
