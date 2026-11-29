import { ACTIVITIES } from '../activities'
import { AREAS, type Area } from '../engine/areas'
import BrickIcon from '../ui/BrickIcon'
import HoldButton from '../ui/HoldButton'
import './Home.css'

interface Props {
  bricks: number
  onStart: (mode: Area | 'mix') => void
  onBuild: () => void
  onParent: () => void
}

export default function Home({ bricks, onStart, onBuild, onParent }: Props) {
  return (
    <div className="screen home">
      <div className="home-bar">
        <button className="brick-count" onClick={onBuild} aria-label="build">
          <BrickIcon size={36} />
          <span className="ltr">{bricks}</span>
          <span>🔨</span>
        </button>
        <HoldButton onHold={onParent} label="parents">
          ⚙️
        </HoldButton>
      </div>

      <div className="home-main">
        <button className="mix-btn" onClick={() => onStart('mix')} aria-label="mix">
          <span className="mix-dots">
            {AREAS.map((a) => (
              <span key={a.id} style={{ background: a.color }} />
            ))}
          </span>
          <span className="mix-play">▶</span>
        </button>

        <div className="area-grid">
          {AREAS.map((a) => (
            <button
              key={a.id}
              className="area-btn"
              style={{ background: a.color }}
              disabled={!ACTIVITIES.some((act) => act.area === a.id)}
              onClick={() => onStart(a.id)}
            >
              <span className="area-emoji">{a.emoji}</span>
              <span className="area-name he-word">{a.nameHe}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
