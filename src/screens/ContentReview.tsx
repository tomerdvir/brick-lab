import { splitTiles } from '../data/hebrew'
import { SENTENCES } from '../data/sentences'
import { WORDS } from '../data/words'
import './ContentReview.css'

export default function ContentReview({ onBack }: { onBack: () => void }) {
  const unreviewed = WORDS.filter((w) => w.reviewed === false).length + SENTENCES.filter((s) => s.reviewed === false).length

  return (
    <div className="screen scroll review">
      <header className="review-bar">
        <button className="icon-btn" onClick={onBack} aria-label="back">
          🏠
        </button>
        <p>
          בדיקת תוכן. שורות מסומנות בצהוב נוספו ללא בדיקה ({unreviewed}).
        </p>
      </header>

      {[1, 2, 3].map((tier) => (
        <section key={tier} className="review-section">
          <h2>מילים, רמה {tier}</h2>
          <div className="review-words">
            {WORDS.filter((w) => w.tier === tier).map((w) => (
              <div key={w.he} className={`review-word ${w.reviewed === false ? 'unreviewed' : ''}`}>
                <span className="review-emoji">{w.emoji}</span>
                <span className="he-word review-he">{w.he}</span>
                <span className="he-word review-tiles">{splitTiles(w.he).join(' · ')}</span>
                <span className="review-en">{w.en}</span>
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="review-section">
        <h2>משפטים</h2>
        {SENTENCES.map((s) => (
          <div key={s.he} className={`review-sentence ${s.reviewed === false ? 'unreviewed' : ''}`}>
            <span className="review-truth">{s.isTrue ? '👍' : '👎'}</span>
            <span className="he-word review-he">{s.he}</span>
            <span className="review-en">רמה {s.level}</span>
          </div>
        ))}
      </section>
    </div>
  )
}
