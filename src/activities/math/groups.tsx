import { hebrewNumber } from '../../engine/hebrew-numbers'
import type { Rng } from '../../engine/rng'
import type { Activity, QuestionProps } from '../../engine/types'
import NumberPad, { AnswerBox, useNumberAnswer } from '../../ui/NumberPad'
import './math.css'

export interface GroupsQ {
  key: string
  groups: number
  size: number
  item: string
  layout: 'plates' | 'array'
  answer: number
}

export const ITEMS = ['🍎', '🍓', '⭐', '🐞', '🔵', '🍪', '🌸', '🐟'] as const

/** Describes the picture without saying the total. */
export function narrate(q: GroupsQ): string {
  return q.layout === 'array'
    ? `${hebrewNumber(q.groups)} כפול ${hebrewNumber(q.size)}. כמה יש בסך הכל`
    : `${hebrewNumber(q.groups)} קבוצות. כמה יש בסך הכל`
}

export function generate(level: number, rng: Rng): GroupsQ {
  let groups: number
  let size: number
  if (level <= 1) {
    groups = 2
    size = rng.int(1, 5)
  } else if (level === 2) {
    groups = rng.int(2, 5)
    size = rng.pick([2, 5, 10])
  } else {
    groups = rng.int(3, 4)
    size = rng.int(3, 4)
  }
  const item = rng.pick(ITEMS)
  const layout = level >= 4 ? 'array' : 'plates'
  return { key: `${groups}x${size}${item}${layout}`, groups, size, item, layout, answer: groups * size }
}

function Groups({ question: q, onResult }: QuestionProps<GroupsQ>) {
  const state = useNumberAnswer(q.answer, onResult)
  const items = (n: number) => Array.from({ length: n }, (_, i) => <span key={i}>{q.item}</span>)

  return (
    <div className="activity">
      <div className="prompt">
        {q.layout === 'array' ? (
          <>
            <div className="groups-label ltr">
              {q.groups} × {q.size}
            </div>
            <div className="groups-array ltr" style={{ gridTemplateColumns: `repeat(${q.size}, auto)` }}>
              {items(q.groups * q.size)}
            </div>
          </>
        ) : (
          <div className="groups-plates">
            {Array.from({ length: q.groups }, (_, g) => (
              <div key={g} className="groups-plate" style={{ gridTemplateColumns: `repeat(${Math.min(q.size, 5)}, auto)` }}>
                {items(q.size)}
              </div>
            ))}
          </div>
        )}
        <div className="equation">
          <AnswerBox state={state} />
        </div>
      </div>
      <NumberPad state={state} />
    </div>
  )
}

const activity: Activity<GroupsQ> = {
  id: 'math.groups',
  area: 'math',
  maxLevel: 4,
  instructionHe: 'כמה יש בסך הכל?',
  narrate,
  generate,
  Component: Groups,
}

export default activity
