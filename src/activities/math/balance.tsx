import { hebrewNumber, opHe } from '../../engine/hebrew-numbers'
import type { Rng } from '../../engine/rng'
import type { Activity, QuestionProps } from '../../engine/types'
import NumberPad, { AnswerBox, useNumberAnswer } from '../../ui/NumberPad'
import './math.css'

type Op = '+' | '-'

/** `a op b` on the left pan balances `answer rightOp d` on the right pan. */
export interface BalanceQ {
  key: string
  a: number
  op: Op
  b: number
  rightOp: Op
  d: number
  answer: number
}

const apply = (x: number, op: Op, y: number) => (op === '+' ? x + y : x - y)

export function narrate(q: BalanceQ): string {
  return `${hebrewNumber(q.a)} ${opHe(q.op)} ${hebrewNumber(q.b)} שווה כמה ${opHe(q.rightOp)} ${hebrewNumber(q.d)}`
}

export function leftValue(q: BalanceQ): number {
  return apply(q.a, q.op, q.b)
}

function make(a: number, op: Op, b: number, rightOp: Op, d: number): BalanceQ {
  const left = apply(a, op, b)
  const answer = rightOp === '+' ? left - d : left + d
  return { key: `${a}${op}${b}=_${rightOp}${d}`, a, op, b, rightOp, d, answer }
}

function sumSide(rng: Rng, max: number, avoidTrivial: boolean): BalanceQ {
  for (let tries = 0; ; tries++) {
    const total = max > 10 && rng.chance(0.7) ? rng.int(11, max) : rng.int(3, Math.min(max, 10))
    const a = rng.int(1, total - 1)
    const d = rng.int(1, total - 1)
    const q = make(a, '+', total - a, '+', d)
    const trivial = d === q.a || d === q.b
    if (!avoidTrivial || !trivial || tries > 20) return q
  }
}

export function generate(level: number, rng: Rng): BalanceQ {
  if (level <= 1) return sumSide(rng, 10, false)
  if (level === 2) return sumSide(rng, 20, true)
  if (rng.chance(0.5)) {
    // a - b = _ + d
    const a = rng.int(6, 20)
    const b = rng.int(1, a - 3)
    const d = rng.int(1, a - b - 1)
    return make(a, '-', b, '+', d)
  }
  // a + b = _ - d
  const total = rng.int(4, 16)
  const a = rng.int(1, total - 1)
  return make(a, '+', total - a, '-', rng.int(1, 20 - total))
}

const TILT_DEG = 7

function Balance({ question: q, onResult }: QuestionProps<BalanceQ>) {
  const state = useNumberAnswer(q.answer, onResult)
  const sign = (op: Op) => (op === '+' ? '+' : '−')

  let tilt = 0
  if (state.lastWrong !== null && state.phase === 'answering') {
    const right = apply(state.lastWrong, q.rightOp, q.d)
    tilt = Math.sign(right - leftValue(q)) * TILT_DEG
  }

  return (
    <div className="activity">
      <div className="prompt">
        <div className="balance ltr">
          <div className="balance-beam" style={{ transform: `rotate(${tilt}deg)` }}>
            <div className="balance-pan">
              {q.a} {sign(q.op)} {q.b}
            </div>
            <div className="balance-pan">
              <AnswerBox state={state} /> {sign(q.rightOp)} {q.d}
            </div>
          </div>
          <div className="balance-stand" />
        </div>
      </div>
      <NumberPad state={state} />
    </div>
  )
}

const activity: Activity<BalanceQ> = {
  id: 'math.balance',
  area: 'math',
  maxLevel: 3,
  instructionHe: 'איזה מספר יאזן את המאזניים?',
  narrate,
  generate,
  Component: Balance,
}

export default activity
