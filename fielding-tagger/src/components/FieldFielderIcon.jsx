import { useRef } from 'react'
import { fielderBadge } from '../data/teams'

const CENTER = 50
const BOUNDARY_R = 47

function clampToBoundary(x, y) {
  const dx = x - CENTER
  const dy = y - CENTER
  const dist = Math.sqrt(dx * dx + dy * dy)
  if (dist <= BOUNDARY_R) return { x, y }
  const scale = BOUNDARY_R / dist
  return { x: CENTER + dx * scale, y: CENTER + dy * scale }
}

function FieldFielderIcon({ fielder, position, isSelected, onSelect, onMove, containerRef }) {
  const draggingRef = useRef(false)

  const updateFromPointer = (event) => {
    const rect = containerRef.current.getBoundingClientRect()
    const rawX = ((event.clientX - rect.left) / rect.width) * 100
    const rawY = ((event.clientY - rect.top) / rect.height) * 100
    const { x, y } = clampToBoundary(rawX, rawY)
    onMove(fielder.id, { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) })
  }

  const handlePointerDown = (event) => {
    event.stopPropagation()
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is best-effort — dragging still works via document-level
      // move/up if the browser rejects capture for this pointer id.
    }
    draggingRef.current = true
    onSelect(fielder.id)
  }

  const handlePointerMove = (event) => {
    if (!draggingRef.current) return
    updateFromPointer(event)
  }

  const handlePointerUp = (event) => {
    draggingRef.current = false
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      // No-op if capture was never established.
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      title={fielder.name}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{ left: `${position.x}%`, top: `${position.y}%` }}
      className={`absolute z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none select-none items-center justify-center rounded-full border-2 text-[8px] font-bold tracking-tight shadow-lg transition-colors active:cursor-grabbing ${
        isSelected
          ? 'border-emerald-300 bg-emerald-500 text-slate-950 ring-2 ring-emerald-300'
          : 'border-slate-100/80 bg-slate-800/90 text-slate-100 hover:border-emerald-300'
      }`}
    >
      {fielderBadge(fielder)}
    </div>
  )
}

export default FieldFielderIcon
