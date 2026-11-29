import { AREAS, type Area } from '../engine/areas'
import { speak } from '../engine/speech'
import './Home.css'

const TEST_WORDS = ['דָּג', 'כֶּלֶב', 'תַּרְנְגוֹל']

interface Props {
  onStart: (mode: Area | 'mix') => void
}

export default function Home({ onStart }: Props) {
  return (
    <div className="screen home">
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
            onClick={() => onStart(a.id)}
          >
            <span className="area-emoji">{a.emoji}</span>
            <span className="area-name he-word">{a.nameHe}</span>
          </button>
        ))}
      </div>

      <div className="test-panel">
        <div className="test-words">
          {TEST_WORDS.map((w) => (
            <span key={w} className="he-word">
              {w}
            </span>
          ))}
        </div>
        <div className="test-buttons">
          <button className="big-btn" onClick={() => speak(TEST_WORDS[2], { keepNikud: true })}>
            🔊 ניקוד
          </button>
          <button className="big-btn" onClick={() => speak(TEST_WORDS[2])}>
            🔊 בלי ניקוד
          </button>
        </div>
      </div>
    </div>
  )
}
