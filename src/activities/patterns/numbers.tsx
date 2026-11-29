import type { Rng } from '../../engine/rng'
import type { Activity, QuestionProps } from '../../engine/types'
import NumberPad, { AnswerBox, useNumberAnswer } from '../../ui/NumberPad'
import './patterns.css'

export type SeqRule = { kind: 'step'; step: number } | { kind: 'double' } | { kind: 'alt'; steps: [number, number] }

export interface NumberSeqQ {
  key: string
  seq: number[]
  blank: number
  rule: SeqRule
}

export function buildSequence(start: number, rule: SeqRule, length: number): number[] {
  const seq = [start]
  for (let i = 1; i < length; i++) {
    const prev = seq[i - 1]
    if (rule.kind === 'step') seq.push(prev + rule.step)
    else if (rule.kind === 'double') seq.push(prev * 2)
    else seq.push(prev + rule.steps[(i - 1) % 2])
  }
  return seq
}

const LENGTH = 5

function stepRule(rng: Rng, steps: readonly number[]): { start: number; rule: SeqRule } {
  const step = rng.pick(steps)
  const span = step * (LENGTH - 1)
  if (step === 5 || step === 10) return { start: step * rng.int(0, 6), rule: { kind: 'step', step } }
  if (step < 0) return { start: rng.int(-span, -span + 15), rule: { kind: 'step', step } }
  return { start: rng.int(0, 20), rule: { kind: 'step', step } }
}

export function generate(level: number, rng: Rng): NumberSeqQ {
  let start: number
  let rule: SeqRule
  let length = LENGTH
  if (level <= 1) ({ start, rule } = stepRule(rng, [1, 2]))
  else if (level === 2) ({ start, rule } = stepRule(rng, [5, 10, -1, -2]))
  else if (level === 3) ({ start, rule } = stepRule(rng, [3, 4, -3]))
  else if (rng.chance(0.4)) {
    start = rng.pick([1, 2, 3, 5])
    rule = { kind: 'double' }
  } else {
    const steps = rng.pick([
      [1, 2],
      [2, 3],
      [1, 3],
      [3, -1],
      [4, -2],
      [5, -2],
    ] as [number, number][])
    start = rng.int(0, 10) + (steps[1] < 0 ? -steps[1] : 0)
    rule = { kind: 'alt', steps }
    length = 6
  }
  const seq = buildSequence(start, rule, length)
  const blank = level <= 1 ? rng.int(2, length - 1) : rng.int(1, length - 1)
  return { key: `seq:${seq.join(',')}|${blank}`, seq, blank, rule }
}

function Numbers({ question: q, onResult }: QuestionProps<NumberSeqQ>) {
  const state = useNumberAnswer(q.seq[q.blank], onResult)
  return (
    <div className="activity">
      <div className="prompt">
        <div className="number-row">
          {q.seq.map((n, i) =>
            i === q.blank ? (
              <AnswerBox key={i} state={state} />
            ) : (
              <span key={i} className="number-cell">
                {n}
              </span>
            ),
          )}
        </div>
      </div>
      <NumberPad state={state} />
    </div>
  )
}

const activity: Activity<NumberSeqQ> = {
  id: 'patterns.numbers',
  area: 'patterns',
  maxLevel: 4,
  instructionHe: 'איזה מספר חסר בשורה?',
  generate,
  Component: Numbers,
}

export default activity
