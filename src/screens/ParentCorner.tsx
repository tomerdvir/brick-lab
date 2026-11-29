import { useEffect, useState } from 'react'
import { ACTIVITIES } from '../activities'
import { AREAS } from '../engine/areas'
import { getLevel, resetProgress, setLevel, type ProgressState } from '../engine/progress'
import { hasHebrewVoice, isSpeechAvailable, pickHebrewVoice, speak, warmSpeech } from '../engine/speech'
import './ParentCorner.css'

const NAMES: Record<string, string> = {
  'math.missing-number': 'מספר חסר',
  'math.balance': 'מאזניים',
  'math.compare': 'גדול, קטן, שווה',
  'math.groups': 'קבוצות שוות',
  'reading.word-to-picture': 'מילה לתמונה',
  'reading.picture-to-word': 'תמונה למילה',
  'reading.build-word': 'בניית מילה',
  'reading.true-false': 'נכון או לא נכון',
  'patterns.next': 'מה בא אחר כך',
  'patterns.numbers': 'סדרת מספרים',
  'patterns.matrix': 'טבלת צורות',
  'spatial.copy': 'העתקת ציור',
  'spatial.mirror': 'מראה',
  'spatial.count-cubes': 'ספירת קוביות',
}

interface Props {
  progress: ProgressState
  onProgress: (next: ProgressState) => void
  onHome: () => void
  onReview: () => void
}

export default function ParentCorner({ progress, onProgress, onHome, onReview }: Props) {
  const settings = progress.settings
  const updateSettings = (patch: Partial<ProgressState['settings']>) =>
    onProgress({ ...progress, settings: { ...settings, ...patch } })

  const [hebrewVoice, setHebrewVoice] = useState(() => pickHebrewVoice()?.name ?? null)
  useEffect(() => {
    warmSpeech()
    const refresh = () => setHebrewVoice(pickHebrewVoice()?.name ?? null)
    refresh()
    window.speechSynthesis?.addEventListener?.('voiceschanged', refresh)
    const id = window.setInterval(refresh, 500)
    window.setTimeout(() => clearInterval(id), 4000)
    return () => {
      window.speechSynthesis?.removeEventListener?.('voiceschanged', refresh)
      clearInterval(id)
    }
  }, [])

  const speechNote = !isSpeechAvailable()
    ? 'הדפדפן הזה לא תומך בהקראה.'
    : hebrewVoice || hasHebrewVoice()
      ? `נמצא קול בעברית${hebrewVoice ? `: ${hebrewVoice}` : ''}.`
      : 'לא נמצא קול עברית במכשיר — בלי זה Safari שותק על עברית. הגדרות ← נגישות ← תוכן מוקרא ← קולות ← עברית (Carmit). גם ודאו שמתג ההשתקה בצד המכשיר כבוי.'

  return (
    <div className="screen scroll parent">
      <header className="parent-bar">
        <button className="icon-btn" onClick={onHome} aria-label="home">
          🏠
        </button>
        <h1>פינת ההורים</h1>
      </header>

      <section className="parent-section">
        <h2>רמות</h2>
        <p className="parent-note">
          הרמה עולה אחרי 2 תשובות נכונות בניסיון ראשון ברצף, ויורדת אחרי 2 טעויות ברצף.
        </p>
        {AREAS.map((area) => (
          <div key={area.id} className="parent-area">
            <h3>
              {area.emoji} {area.nameHe}
            </h3>
            {ACTIVITIES.filter((a) => a.area === area.id).map((a) => {
              const level = getLevel(progress, a.id)
              return (
                <div key={a.id} className="parent-row">
                  <span className="parent-name">{NAMES[a.id] ?? a.id}</span>
                  <button
                    className="parent-step"
                    disabled={level <= 1}
                    onClick={() => onProgress(setLevel(progress, a.id, level - 1, a.maxLevel))}
                    aria-label="level down"
                  >
                    −
                  </button>
                  <span className="parent-level">
                    {level} / {a.maxLevel}
                  </span>
                  <button
                    className="parent-step"
                    disabled={level >= a.maxLevel}
                    onClick={() => onProgress(setLevel(progress, a.id, level + 1, a.maxLevel))}
                    aria-label="level up"
                  >
                    +
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </section>

      <section className="parent-section">
        <h2>הקראה</h2>
        <label className="parent-toggle">
          <input type="checkbox" checked={settings.sound} onChange={(e) => updateSettings({ sound: e.target.checked })} />
          הקראה פעילה (כפתורי הרמקול)
        </label>
        <label className="parent-toggle">
          <input
            type="checkbox"
            checked={settings.speakNikud}
            onChange={(e) => updateSettings({ speakNikud: e.target.checked })}
          />
          לשלוח את הטקסט להקראה עם ניקוד
        </label>
        <div className="parent-row">
          <button
            className="big-btn parent-small"
            onClick={() => speak('שָׁלוֹם, אֲנִי מַקְרִיאָה בְּעִבְרִית', { force: true })}
          >
            🔊 בדיקה
          </button>
          <span className="parent-note">{speechNote}</span>
        </div>
      </section>

      <section className="parent-section">
        <h2>תוכן</h2>
        <button className="big-btn parent-small" onClick={onReview}>
          📖 בדיקת מילים ומשפטים
        </button>
      </section>

      <section className="parent-section">
        <h2>איפוס</h2>
        <p className="parent-note">מוחק רמות, לבנים ואת הלוח. ההגדרות נשמרות.</p>
        <button
          className="big-btn parent-small parent-danger"
          onClick={() => {
            if (confirm('לאפס את כל ההתקדמות?')) onProgress(resetProgress(progress))
          }}
        >
          איפוס התקדמות
        </button>
      </section>
    </div>
  )
}
