const NIKUD = /[\u0591-\u05C7]/g
/** Latin ?/! are spoken as English words by non-Hebrew voices. */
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

function voices(): SpeechSynthesisVoice[] {
  if (!isSpeechAvailable()) return []
  return window.speechSynthesis.getVoices()
}

/** Match he-IL / he_IL / Carmit / Hebrew — iOS naming varies. */
export function pickHebrewVoice(): SpeechSynthesisVoice | undefined {
  const list = voices()
  return (
    list.find((v) => /^he([-_]|$)/i.test(v.lang)) ||
    list.find((v) => /carmit|hebrew|עברית/i.test(v.name))
  )
}

export function hasHebrewVoice(): boolean {
  return !!pickHebrewVoice()
}

/** Call early so Safari starts loading the voice list before the first tap. */
export function warmSpeech(): void {
  if (!isSpeechAvailable()) return
  const synth = window.speechSynthesis
  synth.getVoices()
  const refresh = () => {
    synth.getVoices()
  }
  synth.addEventListener?.('voiceschanged', refresh)
  synth.onvoiceschanged = refresh
}

/** Must be called from a tap handler the first time, or iOS stays silent. */
export function speak(text: string, options: { keepNikud?: boolean; force?: boolean } = {}): void {
  if (!isSpeechAvailable() || (!config.enabled && !options.force)) return
  warmSpeech()
  const spoken = forSpeech(text, options.keepNikud ?? config.keepNikud)
  if (!spoken) return

  const synth = window.speechSynthesis
  // Unstick a paused synth (Chrome bug; sometimes iOS too) before we touch the queue.
  if (synth.paused) synth.resume()
  // Stop any in-flight utterance. Keep this in the same turn as speak() — a
  // setTimeout after cancel() drops iOS user-activation and stays silent.
  if (synth.speaking || synth.pending) synth.cancel()

  const utterance = new SpeechSynthesisUtterance(spoken)
  utterance.lang = 'he-IL'
  utterance.rate = 0.9
  const voice = pickHebrewVoice()
  if (voice) {
    utterance.voice = voice
    utterance.lang = voice.lang || 'he-IL'
  }

  synth.speak(utterance)
  if (synth.paused) synth.resume()
}

if (typeof window !== 'undefined') warmSpeech()
