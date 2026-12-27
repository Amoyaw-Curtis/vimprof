import { describe, expect, it } from 'vitest'
import { countVimKeystrokes } from '../utils/vimHelpers'
import { VIM_LABS } from './labs'
import { VIM_TIPS } from './tips'

describe('curated content integrity', () => {
  it('has unique tip IDs and valid tiers', () => {
    const ids = new Set(VIM_TIPS.map((t) => t.id))
    expect(ids.size).toBe(VIM_TIPS.length)
    for (const tip of VIM_TIPS) {
      expect([1, 2, 3, 4]).toContain(tip.tier)
      expect(tip.keys.length).toBeGreaterThan(0)
    }
  })

  it('has unique lab IDs, positive par, and distinct starter/target code', () => {
    const ids = new Set(VIM_LABS.map((l) => l.id))
    expect(ids.size).toBe(VIM_LABS.length)
    for (const lab of VIM_LABS) {
      expect(lab.par).toBeGreaterThan(0)
      expect(lab.starterCode).not.toBe(lab.targetCode)
      expect(lab.hints.length).toBeGreaterThan(0)
      expect(lab.optimalSteps.length).toBeGreaterThan(0)
      expect(lab.optimalSteps.map((s) => s.keys).join('')).toBe(lab.optimalKeys)
      expect(lab.par).toBe(countVimKeystrokes(lab.optimalKeys))
    }
  })
})
