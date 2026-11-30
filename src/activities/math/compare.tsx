import { useState } from 'react'
import { hebrewNumber, opHe } from '../../engine/hebrew-numbers'
import type { Rng } from '../../engine/rng'
import type { Activity, QuestionProps } from '../../engine/types'
import ChoiceGrid from '../../ui/ChoiceGrid'
import './math.css'

export type Rel = '<' | '=' | '>'
type Kind = 'num' | 'sum' | 'diff'

export interface Side {
  a: number
  op?: '+' | '-'
  b?: number
}

export interface CompareQ {
  key: string
  left: Side
  right: Side
  answer: Rel
}

export const RELATIONS: readonly Rel[] = ['<', '=', '>']

export function valueOf(side: Side): number {
  if (side.op === undefined || side.b === undefined) return side.a
  return side.op === '+' ? side.a + side.b : side.a - side.b
}

export function relationOf(x: number, y: number): Rel {
  return x < y ? '<' : x > y ? '>' : '='
}

export function narrate(q: CompareQ): string {
  const say = (side: Side) =>
    side.op === undefined || side.b === undefined
      ? hebrewNumber(side.a)
      : `${hebrewNumber(side.a)} ${opHe(side.op)} ${hebrewNumber(side.b)}`
  return `איזה צד גדול יותר, ${say(q.left)} או ${say(q.right)}`
}

function sideText(side: Side): string {
  return side.op === undefined ? `${side.a}` : `${side.a}${side.op}${side.b}`
}

function range(kind: Kind, max: number): [number, number] {
  if (kind === 'num') return [1, max]
  if (kind === 'sum') return [2, max]
  return [0, max - 1]
}

function build(kind: Kind, value: number, max: number, rng: Rng): Side {
  if (kind === 'num') return { a: value }
  if (kind === 'sum') {
    const a = rng.int(1, value - 1)
    return { a, op: '+', b: value - a }
  }
  const b = rng.int(1, max - value)
  return { a: value + b, op: '-', b }
}

function kindsFor(level: number, rng: Rng): [Kind, Kind] {
  if (level <= 1) return rng.chance(0.5) ? ['num', 'sum'] : ['sum', 'num']
  if (level === 2) return ['sum', 'sum']
  const other: Kind = rng.pick(['sum', 'diff'] as const)
  return rng.chance(0.5) ? ['diff', other] : [other, 'diff']
}

export function generate(level: number, rng: Rng): CompareQ {
  const max = level >= 3 ? 20 : 10
  const [leftKind, rightKind] = kindsFor(level, rng)
  const answer = rng.pick(RELATIONS)
  const [lMin, lMax] = range(leftKind, max)
  const [rMin, rMax] = range(rightKind, max)
  // Keep the two sides close from level 2 on so he has to work them out.
  const spread = level >= 2 ? 4 : max

  for (;;) {
    const lv = rng.int(lMin, lMax)
    let lo = rMin
    let hi = rMax
    if (answer === '=') lo = hi = lv
    else if (answer === '<') [lo, hi] = [Math.max(rMin, lv + 1), Math.min(rMax, lv + spread)]
    else [lo, hi] = [Math.max(rMin, lv - spread), Math.min(rMax, lv - 1)]
    if (lo < rMin || hi > rMax || lo > hi) continue
    const rv = rng.int(lo, hi)
    const left = build(leftKind, lv, max, rng)
    const right = build(rightKind, rv, max, rng)
    return { key: `${sideText(left)}${answer}${sideText(right)}`, left, right, answer }
  }
}

function SideView({ side }: { side: Side }) {
  return (
    <span className="compare-side">
      {side.op === undefined ? side.a : `${side.a} ${side.op === '+' ? '+' : '−'} ${side.b}`}
    </span>
  )
}

function Compare({ question: q, onResult }: QuestionProps<CompareQ>) {
  const [solved, setSolved] = useState(false)
  return (
    <div className="activity">
      <div className="prompt">
        <div className="equation compare ltr">
          <SideView side={q.left} />
          <span className={`compare-slot ${solved ? 'solved' : ''}`}>{solved ? q.answer : '?'}</span>
          <SideView side={q.right} />
        </div>
      </div>
      <ChoiceGrid
        className="ltr compare-choices"
        choices={RELATIONS.map((r) => ({ id: r, content: r, label: r }))}
        correctId={q.answer}
        onCorrect={() => setSolved(true)}
        onResult={onResult}
        columns={3}
      />
    </div>
  )
}

const activity: Activity<CompareQ> = {
  id: 'math.compare',
  area: 'math',
  maxLevel: 3,
  instructionHe: 'איזה צד גדול יותר?',
  narrate,
  generate,
  Component: Compare,
}

export default activity
