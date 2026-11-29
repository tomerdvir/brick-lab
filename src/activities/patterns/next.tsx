import { useState } from 'react'
import type { Rng } from '../../engine/rng'
import type { Activity, QuestionProps } from '../../engine/types'
import ChoiceGrid from '../../ui/ChoiceGrid'
import Shape, { COLOR_NAMES, SHAPES, shapeKey, type ShapeSpec } from '../../ui/Shape'
import { buildOptions } from './options'
import './patterns.css'

export interface NextQ {
  key: string
  /** The visible items, in reading order. */
  sequence: ShapeSpec[]
  answer: ShapeSpec
  options: ShapeSpec[]
  /** How the sequence was built, so tests can recompute the answer. */
  rule:
    | { kind: 'unit'; unit: ShapeSpec[] }
    | { kind: 'cycles'; shapes: ShapeSpec['shape'][]; colors: ShapeSpec['color'][] }
    | { kind: 'grow'; base: ShapeSpec; cycle: number }
    | { kind: 'rotate'; base: ShapeSpec; start: number; step: number }
}

const LEVEL_UNITS = [[], ['AB', 'AAB', 'ABB'], ['ABC', 'AABB', 'ABAC']]

export function itemAt(rule: NextQ['rule'], i: number): ShapeSpec {
  switch (rule.kind) {
    case 'unit':
      return rule.unit[i % rule.unit.length]
    case 'cycles':
      return { shape: rule.shapes[i % rule.shapes.length], color: rule.colors[i % rule.colors.length] }
    case 'grow':
      return { ...rule.base, size: (i % rule.cycle) + 1 + (5 - rule.cycle) }
    case 'rotate':
      return { ...rule.base, rotation: (((rule.start + rule.step * i) % 360) + 360) % 360 }
  }
}

function distinctItems(rng: Rng, n: number): ShapeSpec[] {
  const shapes = rng.shuffle(SHAPES).slice(0, n)
  const colors = rng.shuffle(COLOR_NAMES).slice(0, n)
  return shapes.map((shape, i) => ({ shape, color: colors[i] }))
}

function makeRule(level: number, rng: Rng): { rule: NextQ['rule']; period: number } {
  if (level <= 2) {
    const template = rng.pick(LEVEL_UNITS[Math.max(1, level)])
    const items = distinctItems(rng, new Set(template).size)
    const unit = [...template].map((ch) => items[ch.charCodeAt(0) - 65])
    return { rule: { kind: 'unit', unit }, period: unit.length }
  }
  if (level === 3) {
    const [s, c] = rng.chance(0.5) ? [2, 3] : [3, 2]
    const shapes = rng.shuffle(SHAPES).slice(0, s)
    const colors = rng.shuffle(COLOR_NAMES).slice(0, c)
    return { rule: { kind: 'cycles', shapes, colors }, period: Math.max(s, c) }
  }
  if (rng.chance(0.5)) {
    const base: ShapeSpec = { shape: rng.pick(SHAPES), color: rng.pick(COLOR_NAMES) }
    const cycle = rng.int(3, 4)
    return { rule: { kind: 'grow', base, cycle }, period: cycle }
  }
  const base: ShapeSpec = { shape: 'arrow', color: rng.pick(COLOR_NAMES) }
  const step = rng.pick([90, -90])
  return { rule: { kind: 'rotate', base, start: rng.pick([0, 90, 180, 270]), step }, period: 4 }
}

function distractorCandidates(rule: NextQ['rule'], answer: ShapeSpec, rng: Rng): ShapeSpec[] {
  switch (rule.kind) {
    case 'unit':
      return [
        ...rng.shuffle(rule.unit),
        ...rng.shuffle([
          ...COLOR_NAMES.map((color) => ({ ...answer, color })),
          ...SHAPES.map((shape) => ({ ...answer, shape })),
        ]),
      ]
    case 'cycles':
      return rng.shuffle([
        ...rule.colors.map((color) => ({ shape: answer.shape, color })),
        ...rule.shapes.map((shape) => ({ shape, color: answer.color })),
        ...rule.shapes.flatMap((shape) => rule.colors.map((color) => ({ shape, color }))),
      ])
    case 'grow':
      return rng.shuffle([1, 2, 3, 4, 5].map((size) => ({ ...answer, size })))
    case 'rotate':
      return rng.shuffle([0, 90, 180, 270].map((rotation) => ({ ...answer, rotation })))
  }
}

export function generate(level: number, rng: Rng): NextQ {
  const { rule, period } = makeRule(level, rng)
  const visible = rng.int(2 * period, Math.min(10, 3 * period - 1))
  const sequence = Array.from({ length: visible }, (_, i) => itemAt(rule, i))
  const answer = itemAt(rule, visible)
  const options = buildOptions(answer, distractorCandidates(rule, answer, rng), rng)
  return { key: `next:${sequence.map(shapeKey).join(',')}`, sequence, answer, options, rule }
}

function Next({ question: q, onResult }: QuestionProps<NextQ>) {
  const [solved, setSolved] = useState(false)
  return (
    <div className="activity">
      <div className="prompt">
        <div className="pattern-row" style={{ ['--count' as string]: q.sequence.length + 1 }}>
          {q.sequence.map((s, i) => (
            <div key={i} className="pattern-item">
              <Shape spec={s} />
            </div>
          ))}
          <div className={`pattern-item pattern-blank ${solved ? 'solved' : ''}`}>
            {solved ? <Shape spec={q.answer} /> : '?'}
          </div>
        </div>
      </div>
      <ChoiceGrid
        className="shape-choices"
        choices={q.options.map((o) => ({ id: shapeKey(o), content: <Shape spec={o} /> }))}
        correctId={shapeKey(q.answer)}
        columns={4}
        onCorrect={() => setSolved(true)}
        onResult={onResult}
      />
    </div>
  )
}

const activity: Activity<NextQ> = {
  id: 'patterns.next',
  area: 'patterns',
  maxLevel: 4,
  instructionHe: 'מה בא אחר כך?',
  generate,
  Component: Next,
}

export default activity
