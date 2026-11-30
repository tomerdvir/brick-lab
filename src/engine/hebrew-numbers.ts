const UNDER_TWENTY = [
  'אפס',
  'אחת',
  'שתיים',
  'שלוש',
  'ארבע',
  'חמש',
  'שש',
  'שבע',
  'שמונה',
  'תשע',
  'עשר',
  'אחת עשרה',
  'שתים עשרה',
  'שלוש עשרה',
  'ארבע עשרה',
  'חמש עשרה',
  'שש עשרה',
  'שבע עשרה',
  'שמונה עשרה',
  'תשע עשרה',
]

const TENS = ['', '', 'עשרים', 'שלושים', 'ארבעים', 'חמישים', 'שישים', 'שבעים', 'שמונים', 'תשעים']

/** Feminine counting form, which is what kids hear for arithmetic. Digits outside 0–100 stay digits. */
export function hebrewNumber(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 100) return String(n)
  if (n < 20) return UNDER_TWENTY[n]
  if (n === 100) return 'מאה'
  const tens = Math.floor(n / 10)
  const ones = n % 10
  return ones === 0 ? TENS[tens] : `${TENS[tens]} ו${UNDER_TWENTY[ones]}`
}

export function opHe(op: '+' | '-'): string {
  return op === '+' ? 'ועוד' : 'פחות'
}
