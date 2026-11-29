import { isSpeechEnabled, speak } from '../engine/speech'

export default function SpeakerButton({ text, className }: { text: string; className?: string }) {
  if (!isSpeechEnabled()) return null
  return (
    <button className={`icon-btn ${className ?? ''}`} onClick={() => speak(text)} aria-label="speak">
      🔊
    </button>
  )
}
