import { describe, expect, it } from 'vitest'
import { AREAS } from '../engine/areas'
import { createRng } from '../engine/rng'
import { ACTIVITIES } from '.'

describe('activity registry', () => {
  it('has unique ids that start with their area', () => {
    expect(new Set(ACTIVITIES.map((a) => a.id)).size).toBe(ACTIVITIES.length)
    for (const a of ACTIVITIES) expect(a.id.startsWith(`${a.area}.`)).toBe(true)
  })

  it('has at least two activities in every area, so sessions can vary', () => {
    for (const area of AREAS) expect(ACTIVITIES.filter((a) => a.area === area.id).length).toBeGreaterThanOrEqual(2)
  })

  it('every activity has a spoken instruction and generates at every level', () => {
    for (const a of ACTIVITIES) {
      expect(a.instructionHe.length).toBeGreaterThan(3)
      for (let level = 1; level <= a.maxLevel; level++) expect(a.generate(level, createRng(level)).key).toBeTruthy()
    }
  })
})
