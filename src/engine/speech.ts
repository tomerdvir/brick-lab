const NIKUD = /[\u0591-\u05C7]/g
/** iOS Hebrew voices read these Latin marks as English words ("question mark", "exclamation mark"). */
const TTS_NOISE = /[?!]+/g

let config = { enabled: true, keepNikud: false }

export function stripNikud(text: string): string {
  return text.replace(NIKUD, '')
}

/** Prepare Hebrew text for speechSynthesis: drop marks the voice would spell out. */
export function forSpeech(text: string, keepNikud = false): string {
  const body = keepNikud ? text : stripNikud(text)
  return body.replace(TTS_NOISE, '').replace(/\s+/g, ' ').trim()
}

export function configureSpeech(next: { enabled: boolean; keepNikud: boolean }): void {
  config = next
}

export function isSpeechEnabled(): boolean {
  return config.enabled && isSpeechAvailable()
}

export function isSpeechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function hasHebrewVoice(): boolean {
  return isSpeechAvailable() && window.speechSynthesis.getVoices().some((v) => v.lang.startsWith('he'))
}

/** Must be called from a tap handler the first time, or iOS stays silent. */
export function speak(text: string, options: { keepNikud?: boolean; force?: boolean } = {}): void {
  if (!isSpeechAvailable() || (!config.enabled && !options.force)) return
  const synth = window.speechSynthesis
  synth.cancel()
  const keepNikud = options.keepNikud ?? config.keepNikud
  const utterance = new SpeechSynthesisUtterance(forSpeech(text, keepNikud))
  utterance.lang = 'he-IL'
  utterance.rate = 0.85
  const voice = synth.getVoices().find((v) => v.lang.startsWith('he'))
  if (voice) utterance.voice = voice
  synth.speak(utterance)
}
