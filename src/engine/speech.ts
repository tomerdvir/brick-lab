const NIKUD = /[\u0591-\u05C7]/g
/** Latin ?/! are spoken as English words by non-Hebrew voices. */
const TTS_NOISE = /[?!]+/g

let config = { enabled: true, keepNikud: false }
let unlocked = false
let ticket = 0
let resumeKick: ReturnType<typeof setInterval> | null = null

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

/** Touch the synth inside a user gesture so later speaks are allowed. */
export function unlockSpeech(): void {
  if (!isSpeechAvailable() || unlocked) return
  unlocked = true
  warmSpeech()
  try {
    window.speechSynthesis.resume()
  } catch {
    // ignore
  }
}

function stopResumeKick(): void {
  if (resumeKick !== null) {
    clearInterval(resumeKick)
    resumeKick = null
  }
}

function startResumeKick(): void {
  stopResumeKick()
  // Chrome silently pauses utterances; a periodic resume keeps audio flowing.
  resumeKick = setInterval(() => {
    const synth = window.speechSynthesis
    if (!synth.speaking) {
      stopResumeKick()
      return
    }
    synth.resume()
  }, 250)
}

/** Chrome needs a beat after cancel(); Safari/iOS must speak in the same turn as the tap. */
function needsCancelGap(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  return /Chrome|Chromium|Edg/.test(ua) && !/Mobile/.test(ua)
}

type SpeakHandlers = {
  onStart?: () => void
  onEnd?: () => void
  onError?: (error: string) => void
}

/** Drop anything still queued. Also invalidates a speak() that has not started yet. */
export function stopSpeech(): void {
  ticket++
  stopResumeKick()
  if (!isSpeechAvailable()) return
  const synth = window.speechSynthesis
  if (synth.speaking || synth.pending) synth.cancel()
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

  const mine = ++ticket
  const synth = window.speechSynthesis
  stopResumeKick()
  if (synth.paused) synth.resume()

  const utterance = new SpeechSynthesisUtterance(spoken)
  utterance.lang = 'he-IL'
  utterance.rate = 0.9
  utterance.volume = 1
  const voice = pickHebrewVoice()
  if (voice) {
    utterance.voice = voice
    utterance.lang = voice.lang.replace('_', '-') || 'he-IL'
  }

  utterance.onstart = () => {
    startResumeKick()
    options.onStart?.()
  }
  utterance.onend = () => {
    stopResumeKick()
    options.onEnd?.()
  }
  utterance.onerror = (event) => {
    stopResumeKick()
    const error = event.error || 'error'
    if (error === 'interrupted' || error === 'canceled') {
      options.onEnd?.()
      return
    }
    options.onError?.(error)
  }

  const run = () => {
    if (mine !== ticket) return
    synth.speak(utterance)
    synth.resume()
  }

  if (synth.speaking || synth.pending) {
    synth.cancel()
    if (needsCancelGap()) window.setTimeout(run, 60)
    else run()
  } else {
    run()
  }
}

if (typeof window !== 'undefined') {
  warmSpeech()
  const arm = () => unlockSpeech()
  window.addEventListener('pointerdown', arm, { once: true, capture: true })
  window.addEventListener('touchstart', arm, { once: true, capture: true })
  window.addEventListener('click', arm, { once: true, capture: true })
}
