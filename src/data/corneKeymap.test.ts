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

  it('resolves mirrored Layer 2 brackets and operators on both presets', () => {
    for (const preset of [CURRENT_CORNE_PRESET, RECOMMENDED_CORNE_PRESET]) {
      const lbrace = findCharChord('{', preset)
      expect(lbrace?.layer).toBe(2)
      expect(lbrace?.tapKeyId).toBe('L_R0_C1')

      const rbrace = findCharChord('}', preset)
      expect(rbrace?.layer).toBe(2)
      expect(rbrace?.tapKeyId).toBe('L_R2_C1')

      const lparen = findCharChord('(', preset)
      expect(lparen?.layer).toBe(2)
      expect(lparen?.tapKeyId).toBe('L_R0_C4')

      const rparen = findCharChord(')', preset)
      expect(rparen?.layer).toBe(2)
      expect(rparen?.tapKeyId).toBe('L_THUMB_1')

      const plus = findCharChord('+', preset)
      expect(plus?.layer).toBe(2)
      expect(plus?.tapKeyId).toBe('L_R0_C5')

      expect(preset.layers[2].keys.find((k) => k.id === 'L_R1_C5')?.tap).toBe('_')

      const bksp = findCharChord('Backspace', preset)
      expect(bksp?.layer).toBe(0)
      expect(bksp?.tapKeyId).toBe('R_THUMB_1')
    }
  })
})
