import { useRef, useState, type ReactNode } from 'react'
import './ui.css'

const HOLD_MS = 3000

/** Fires only after being held for 3 seconds, so a child doesn't open it by accident. */
export default function HoldButton({ onHold, children, label }: { onHold: () => void; children: ReactNode; label: string }) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [holding, setHolding] = useState(false)

  const start = () => {
    setHolding(true)
    timer.current = setTimeout(() => {
      setHolding(false)
      onHold()
    }, HOLD_MS)
  }
  const cancel = () => {
    clearTimeout(timer.current)
    setHolding(false)
  }

  return (
    <button
      className={`hold-btn ${holding ? 'holding' : ''}`}
      style={{ ['--hold-ms' as string]: `${HOLD_MS}ms` }}
      aria-label={label}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  )
}
