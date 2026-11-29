import { useEffect } from 'react'
import BrickIcon from './BrickIcon'
import './ui.css'

const SHOW_MS = 1300

export default function Feedback({ bricks, onDone }: { bricks: number; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, SHOW_MS)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="feedback-layer" onClick={onDone}>
      <div className="feedback-badge">
        {Array.from({ length: bricks }, (_, i) => (
          <BrickIcon key={i} size={48} />
        ))}
        <span className="ltr">+{bricks}</span>
      </div>
    </div>
  )
}
