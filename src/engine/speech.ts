const NIKUD = /[\u0591-\u05C7]/g
/** Latin ?/! are spoken as English words by non-Hebrew voices. */
const TTS_NOISE = /[?!]+/g

let config = { enabled: true, keepNikud: false }
let unlocked = false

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

/** Match he-IL / he_IL / Carmit / Hebrew — Chrome and Safari naming varies. */
export function pickHebrewVoice(): SpeechSynthesisVoice | undefined {
  const list = voices()
  return (
    list.find((v) => v.lang === 'he-IL' || v.lang === 'he_IL') ||
    list.find((v) => /^he([-_]|$)/i.test(v.lang)) ||
    list.find((v) => /carmit|hebrew|עברית/i.test(v.name))
  )
}

export function hasHebrewVoice(): boolean {
  return !!pickHebrewVoice()
}

/** Call early so Chrome/Safari start loading the voice list before the first tap. */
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

/**
 * Chrome often ignores the first speak() until the synth has been "touched"
 * inside a user gesture. Call once from a pointer/click handler.
 */
export function unlockSpeech(): void {
  if (!isSpeechAvailable() || unlocked) return
  unlocked = true
  warmSpeech()
  // Touching resume inside a user gesture clears Chrome's "paused while idle" trap.
  try {
    window.speechSynthesis.resume()
  } catch {
    // ignore
  }
}

type SpeakHandlers = {
  onStart?: () => void
  onEnd?: () => void
  onError?: (error: string) => void
}

/** Must be called from a tap handler the first time, or browsers stay silent. */
export function speak(
  text: string,
  options: { keepNikud?: boolean; force?: boolean } & SpeakHandlers = {},
): void {
  if (!isSpeechAvailable() || (!config.enabled && !options.force)) return
  unlockSpeech()
  const spoken = forSpeech(text, options.keepNikud ?? config.keepNikud)
  if (!spoken) return

  const synth = window.speechSynthesis
  if (synth.paused) synth.resume()
  if (synth.speaking || synth.pending) synth.cancel()

  const play = (useVoice: boolean) => {
    const utterance = new SpeechSynthesisUtterance(spoken)
    utterance.lang = 'he-IL'
    utterance.rate = 0.9
    utterance.volume = 1
    if (useVoice) {
      const voice = pickHebrewVoice()
      if (voice) {
        utterance.voice = voice
        utterance.lang = voice.lang.replace('_', '-') || 'he-IL'
      }
    }
    utterance.onstart = () => options.onStart?.()
    utterance.onend = () => options.onEnd?.()
    utterance.onerror = (event) => {
      const error = event.error || 'error'
      if (error === 'interrupted' || error === 'canceled') {
        options.onEnd?.()
        return
      }
      // Chrome sometimes rejects an explicit macOS voice — retry with lang only.
      if (useVoice) {
        play(false)
        return
      }
      options.onError?.(error)
    }
    synth.speak(utterance)
    // Chrome can accept speak() while internally paused; always nudge.
    synth.resume()
  }

  // Voices may still be empty on the first tap; speak now (lang=he-IL) and
  // again once the list arrives so Carmit can attach.
  if (voices().length === 0) {
    const once = () => {
      synth.removeEventListener?.('voiceschanged', once)
      if (synth.speaking || synth.pending) synth.cancel()
      play(true)
    }
    synth.addEventListener?.('voiceschanged', once)
  }
  play(true)
}

if (typeof window !== 'undefined') {
  warmSpeech()
  const arm = () => unlockSpeech()
  window.addEventListener('pointerdown', arm, { once: true, capture: true })
  window.addEventListener('touchstart', arm, { once: true, capture: true })
  window.addEventListener('click', arm, { once: true, capture: true })
}
