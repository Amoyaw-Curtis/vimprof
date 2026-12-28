import { describe, expect, it } from 'vitest'
import { CORNE_DRILLS } from './corneDrills'
import {
  CORNE_PRESETS,
  CorneLayerId,
  CURRENT_CORNE_PRESET,
  findCharChord,
  RECOMMENDED_CORNE_PRESET,
} from './corneKeymap'

const LAYER_IDS: CorneLayerId[] = [0, 1, 2, 3, 4, 5]

describe('Corne v4 keymap & drills', () => {
  it('has 46 unique keys on every layer for both presets', () => {
    for (const preset of Object.values(CORNE_PRESETS)) {
      for (const layerId of LAYER_IDS) {
        const layer = preset.layers[layerId]
        expect(layer.keys).toHaveLength(46)
        const ids = new Set(layer.keys.map((k) => k.id))
        expect(ids.size).toBe(46)
      }
    }
  })

  it('has unique drill IDs and non-empty prompts', () => {
    const ids = new Set(CORNE_DRILLS.map((d) => d.id))
    expect(ids.size).toBe(CORNE_DRILLS.length)
    for (const drill of CORNE_DRILLS) {
      expect(drill.prompts.length).toBeGreaterThan(0)
      for (const prompt of drill.prompts) {
        expect(prompt.length).toBeGreaterThan(0)
      }
    }
  })

  it('resolves every character in every drill prompt on both presets', () => {
    for (const preset of [CURRENT_CORNE_PRESET, RECOMMENDED_CORNE_PRESET]) {
      for (const drill of CORNE_DRILLS) {
        for (const prompt of drill.prompts) {
          for (const ch of prompt) {
            const chord = findCharChord(ch, preset)
            expect(chord, `Missing chord for "${ch}" in ${preset.id}`).not.toBeNull()
          }
        }
      }
    }
  })

  it('uses bilateral home-row Shift for uppercase letters', () => {
    const leftUpper = findCharChord('A', CURRENT_CORNE_PRESET)
    expect(leftUpper?.holdKeyIds).toContain('R_R1_C1') // N (RSft)

    const rightUpper = findCharChord('N', CURRENT_CORNE_PRESET)
    expect(rightUpper?.holdKeyIds).toContain('L_R1_C4') // T (LSft)
  })

  it('resolves ) via Layer 3 fallback on current and direct Layer 2 thumb on recommended', () => {
    const currentRParen = findCharChord(')', CURRENT_CORNE_PRESET)
    expect(currentRParen?.layer).toBe(3)
    expect(currentRParen?.tapKeyId).toBe('L_THUMB_1')

    const recommendedRParen = findCharChord(')', RECOMMENDED_CORNE_PRESET)
    expect(recommendedRParen?.layer).toBe(2)
    expect(recommendedRParen?.tapKeyId).toBe('L_THUMB_1')
  })
})
