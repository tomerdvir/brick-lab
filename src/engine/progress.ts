export const STORAGE_KEY = 'bricklab.v1'
export const RECENT_LIMIT = 30
export const BASEPLATE_COLS = 12
export const BASEPLATE_ROWS = 16
export const EMPTY = -1

export interface ActivityProgress {
  level: number
  correctStreak: number
  missStreak: number
}

export interface Settings {
  sound: boolean
  speakNikud: boolean
}

export interface ProgressState {
  activities: Record<string, ActivityProgress>
  bricks: number
  recentKeys: string[]
  /** Row-major colour indexes, EMPTY for no brick. */
  baseplate: number[]
  settings: Settings
}

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

export function defaultProgress(): ProgressState {
  return {
    activities: {},
    bricks: 0,
    recentKeys: [],
    baseplate: new Array(BASEPLATE_COLS * BASEPLATE_ROWS).fill(EMPTY),
    settings: { sound: true, speakNikud: false },
  }
}

function browserStorage(): KeyValueStorage | undefined {
  try {
    return globalThis.localStorage
  } catch {
    return undefined
  }
}

export function loadProgress(storage: KeyValueStorage | undefined = browserStorage()): ProgressState {
  const base = defaultProgress()
  try {
    const raw = storage?.getItem(STORAGE_KEY)
    if (!raw) return base
    const saved = JSON.parse(raw) as Partial<ProgressState>
    const baseplate =
      Array.isArray(saved.baseplate) && saved.baseplate.length === base.baseplate.length
        ? saved.baseplate.map((c) => (Number.isInteger(c) ? c : EMPTY))
        : base.baseplate
    return {
      activities: saved.activities && typeof saved.activities === 'object' ? saved.activities : {},
      bricks: Number.isFinite(saved.bricks) ? Math.max(0, saved.bricks as number) : 0,
      recentKeys: Array.isArray(saved.recentKeys) ? saved.recentKeys.slice(-RECENT_LIMIT) : [],
      baseplate,
      settings: { ...base.settings, ...saved.settings },
    }
  } catch {
    return base
  }
}

export function saveProgress(state: ProgressState, storage: KeyValueStorage | undefined = browserStorage()): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked (private mode): progress simply isn't kept.
  }
}

function activityProgress(state: ProgressState, activityId: string): ActivityProgress {
  return state.activities[activityId] ?? { level: 1, correctStreak: 0, missStreak: 0 }
}

export function getLevel(state: ProgressState, activityId: string): number {
  return activityProgress(state, activityId).level
}

export function bricksFor(firstTry: boolean): number {
  return firstTry ? 2 : 1
}

/** Applies the level rules: 2 first-try corrects in a row go up, 2 misses in a row go down. */
export function recordResult(
  state: ProgressState,
  activityId: string,
  maxLevel: number,
  firstTry: boolean,
): { state: ProgressState; bricksEarned: number } {
  const current = activityProgress(state, activityId)
  let { level, correctStreak, missStreak } = current
  if (firstTry) {
    correctStreak += 1
    missStreak = 0
    if (correctStreak >= 2) {
      level = Math.min(maxLevel, level + 1)
      correctStreak = 0
    }
  } else {
    missStreak += 1
    correctStreak = 0
    if (missStreak >= 2) {
      level = Math.max(1, level - 1)
      missStreak = 0
    }
  }
  const bricksEarned = bricksFor(firstTry)
  return {
    state: {
      ...state,
      bricks: state.bricks + bricksEarned,
      activities: { ...state.activities, [activityId]: { level, correctStreak, missStreak } },
    },
    bricksEarned,
  }
}

export function rememberKey(state: ProgressState, key: string): ProgressState {
  return { ...state, recentKeys: [...state.recentKeys, key].slice(-RECENT_LIMIT) }
}

/**
 * Taps a baseplate cell with a colour (or EMPTY for the eraser). Placing on an empty cell costs
 * one brick, removing refunds it, recolouring is free. Returns null when nothing can change.
 */
export function tapBaseplate(state: ProgressState, index: number, color: number): ProgressState | null {
  const current = state.baseplate[index]
  let bricks = state.bricks
  let next: number
  if (color === EMPTY || current === color) {
    if (current === EMPTY) return null
    next = EMPTY
    bricks += 1
  } else if (current === EMPTY) {
    if (bricks <= 0) return null
    next = color
    bricks -= 1
  } else {
    next = color
  }
  const baseplate = state.baseplate.map((c, i) => (i === index ? next : c))
  return { ...state, bricks, baseplate }
}

/** Clears levels, bricks and the baseplate but keeps the parent's settings. */
export function resetProgress(state: ProgressState): ProgressState {
  return { ...defaultProgress(), settings: state.settings }
}

export function setLevel(state: ProgressState, activityId: string, level: number, maxLevel: number): ProgressState {
  const clamped = Math.min(maxLevel, Math.max(1, level))
  return {
    ...state,
    activities: { ...state.activities, [activityId]: { level: clamped, correctStreak: 0, missStreak: 0 } },
  }
}
