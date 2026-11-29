export type Area = 'math' | 'reading' | 'patterns' | 'spatial'

export interface AreaInfo {
  id: Area
  nameHe: string
  emoji: string
  color: string
}

export const AREAS: readonly AreaInfo[] = [
  { id: 'math', nameHe: 'חֶשְׁבּוֹן', emoji: '🔢', color: 'var(--math)' },
  { id: 'reading', nameHe: 'קְרִיאָה', emoji: '📖', color: 'var(--reading)' },
  { id: 'patterns', nameHe: 'דְּפוּסִים', emoji: '🔷', color: 'var(--patterns)' },
  { id: 'spatial', nameHe: 'בְּנִיָּה', emoji: '🧱', color: 'var(--spatial)' },
]
