const NIKUD = /[\u0591-\u05C7]/g

export function stripNikud(text: string): string {
  return text.replace(NIKUD, '')
}

export function isSpeechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function hasHebrewVoice(): boolean {
  return isSpeechAvailable() && window.speechSynthesis.getVoices().some((v) => v.lang.startsWith('he'))
}

export function speak(text: string, options: { keepNikud?: boolean } = {}): void {
  if (!isSpeechAvailable()) return
  const synth = window.speechSynthesis
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(options.keepNikud ? text : stripNikud(text))
  utterance.lang = 'he-IL'
  utterance.rate = 0.85
  const voice = synth.getVoices().find((v) => v.lang.startsWith('he'))
  if (voice) utterance.voice = voice
  synth.speak(utterance)
}
