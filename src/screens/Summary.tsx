import BrickIcon, { BRICK_COLORS } from '../ui/BrickIcon'
import './Summary.css'

interface Props {
  bricksEarned: number
  onHome: () => void
  onAgain: () => void
  onBuild?: () => void
}

export default function Summary({ bricksEarned, onHome, onAgain, onBuild }: Props) {
  return (
    <div className="screen summary">
      <div className="summary-bricks">
        {Array.from({ length: bricksEarned }, (_, i) => (
          <span key={i} style={{ animationDelay: `${i * 60}ms` }}>
            <BrickIcon size={44} color={BRICK_COLORS[i % 4]} />
          </span>
        ))}
      </div>
      <div className="summary-total ltr">+{bricksEarned}</div>
      <div className="summary-actions">
        {onBuild && (
          <button className="big-btn summary-build" onClick={onBuild} aria-label="build">
            <BrickIcon size={40} /> 🔨
          </button>
        )}
        <button className="big-btn" onClick={onAgain} aria-label="again">
          🔁
        </button>
        <button className="big-btn" onClick={onHome} aria-label="home">
          🏠
        </button>
      </div>
    </div>
  )
}
