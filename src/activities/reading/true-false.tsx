import { SENTENCES } from '../../data/sentences'
import type { Rng } from '../../engine/rng'
import { speak } from '../../engine/speech'
import type { Activity, QuestionProps } from '../../engine/types'
import ChoiceGrid from '../../ui/ChoiceGrid'
import './reading.css'

export interface TrueFalseQ {
  key: string
  sentence: string
  isTrue: boolean
}

export function generate(level: number, rng: Rng): TrueFalseQ {
  const isTrue = rng.chance(0.5)
  const pool = SENTENCES.filter((s) => s.level === Math.min(level, 2) && s.isTrue === isTrue)
  const s = rng.pick(pool)
  return { key: `tf:${s.he}`, sentence: s.he, isTrue: s.isTrue }
}

function TrueFalse({ question: q, onResult }: QuestionProps<TrueFalseQ>) {
  return (
    <div className="activity">
      <div className="prompt">
        <div className="read-sentence he-word">{q.sentence}</div>
      </div>
      <ChoiceGrid
        className="tf-choices"
        choices={[
          { id: 'true', content: '👍', label: 'true' },
          { id: 'false', content: '👎', label: 'false' },
        ]}
        correctId={String(q.isTrue)}
        columns={2}
        onCorrect={() => speak(q.sentence)}
        onResult={onResult}
      />
    </div>
  )
}

const activity: Activity<TrueFalseQ> = {
  id: 'reading.true-false',
  area: 'reading',
  maxLevel: 2,
  instructionHe: 'נכון או לא נכון?',
  generate,
  Component: TrueFalse,
}

export default activity
