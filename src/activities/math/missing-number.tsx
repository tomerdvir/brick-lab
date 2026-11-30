import { hebrewNumber, opHe } from '../../engine/hebrew-numbers'
import type { Rng } from '../../engine/rng'
import type { Activity, QuestionProps } from '../../engine/types'
import NumberPad, { AnswerBox, useNumberAnswer } from '../../ui/NumberPad'

export type Slot = 'a' | 'b' | 'c'

/** Represents `a op b = c` with one slot hidden. */
export interface MissingNumberQ {
  key: string
  a: number
  op: '+' | '-'
  b: number
  c: number
  blank: Slot
}

export function answerOf(q: MissingNumberQ): number {
  return q[q.blank]
}

export function narrate(q: MissingNumberQ): string {
  const word = (slot: Slot) => (q.blank === slot ? 'כמה' : hebrewNumber(q[slot]))
  return `${word('a')} ${opHe(q.op)} ${word('b')} שווה ${word('c')}`
}

function make(a: number, op: '+' | '-', b: number, blank: Slot): MissingNumberQ {
  const c = op === '+' ? a + b : a - b
  return { key: `${a}${op}${b}=${c}|${blank}`, a, op, b, c, blank }
}

/** One of `a + _ = c`, `_ + b = c`, `c - _ = b`, built from a whole and a part. */
function partWhole(rng: Rng, whole: number, part: number, forms: readonly string[]): MissingNumberQ {
  switch (rng.pick(forms)) {
    case 'plusA':
      return make(part, '+', whole - part, 'a')
    case 'minus':
      return make(whole, '-', part, 'b')
    default:
      return make(whole - part, '+', part, 'b')
  }
}

export function generate(level: number, rng: Rng): MissingNumberQ {
  const allForms = ['plusB', 'plusA', 'minus']
  if (level <= 1) {
    const whole = rng.int(2, 10)
    return partWhole(rng, whole, rng.int(1, whole - 1), ['plusB'])
  }
  if (level === 2) {
    const whole = rng.int(2, 10)
    return partWhole(rng, whole, rng.int(1, whole - 1), allForms)
  }
  if (level === 3) {
    const whole = rng.chance(0.75) ? rng.int(11, 20) : rng.int(5, 10)
    return partWhole(rng, whole, rng.int(1, whole - 1), allForms)
  }
  if (level === 4) {
    const tens = rng.int(2, 10)
    return partWhole(rng, tens * 10, rng.int(1, tens - 1) * 10, allForms)
  }
  // Level 5: two-digit plus/minus one-digit, crossing a ten.
  const blank: Slot = rng.pick(['b', 'c'] as const)
  if (rng.chance(0.5)) {
    const a = rng.int(1, 8) * 10 + rng.int(1, 9)
    const b = rng.int(10 - (a % 10), 9)
    return make(a, '+', b, blank)
  }
  const a = rng.int(2, 9) * 10 + rng.int(0, 8)
  const b = rng.int((a % 10) + 1, 9)
  return make(a, '-', b, blank)
}

function MissingNumber({ question: q, onResult }: QuestionProps<MissingNumberQ>) {
  const state = useNumberAnswer(answerOf(q), onResult)
  const show = (slot: Slot) => (q.blank === slot ? <AnswerBox state={state} /> : <span>{q[slot]}</span>)
  return (
    <div className="activity">
      <div className="prompt">
        <div className="equation ltr">
          {show('a')}
          <span>{q.op === '+' ? '+' : '−'}</span>
          {show('b')}
          <span>=</span>
          {show('c')}
        </div>
      </div>
      <NumberPad state={state} />
    </div>
  )
}

const activity: Activity<MissingNumberQ> = {
  id: 'math.missing-number',
  area: 'math',
  maxLevel: 5,
  instructionHe: 'איזה מספר חסר?',
  narrate,
  generate,
  Component: MissingNumber,
}

export default activity
