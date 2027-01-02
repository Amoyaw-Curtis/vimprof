import { describe, expect, it } from 'vitest'
import { CORNE_DRILLS } from './corneDrills'
import {
  analyzeCornePreset,
  clonePreset,
  CORNE_IMPROVEMENTS,
  CORNE_PRESETS,
  CorneLayerId,
  CURRENT_CORNE_PRESET,
  findCharChord,
  QWERTY_CORNE_PRESET,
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

  it('resolves every character in every drill prompt on all built-in presets', () => {
    for (const preset of [CURRENT_CORNE_PRESET, RECOMMENDED_CORNE_PRESET, QWERTY_CORNE_PRESET]) {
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

      expect(preset.layers[2].keys.find((k) => k.id === 'L_R1_C5')?.tap).toBe('_')

      const bksp = findCharChord('Backspace', preset)
      expect(bksp?.layer).toBe(0)
      expect(bksp?.tapKeyId).toBe('R_THUMB_1')
    }

    const plusCurrent = findCharChord('+', CURRENT_CORNE_PRESET)
    expect(plusCurrent?.layer).toBe(2)
    expect(plusCurrent?.tapKeyId).toBe('L_R0_C5')
  })

  it('applies all Keymap Advisor suggestions on Suggested Coding v4', () => {
    expect(findCharChord('-', RECOMMENDED_CORNE_PRESET)?.tapKeyId).toBe('L_INNER_0')
    expect(findCharChord('_', RECOMMENDED_CORNE_PRESET)?.tapKeyId).toBe('L_INNER_1')
    expect(findCharChord('=', RECOMMENDED_CORNE_PRESET)?.tapKeyId).toBe('R_INNER_0')
    expect(findCharChord('+', RECOMMENDED_CORNE_PRESET)?.tapKeyId).toBe('R_INNER_1')

    const l0Thumb0 = RECOMMENDED_CORNE_PRESET.layers[0].keys.find((k) => k.id === 'L_THUMB_0')
    expect(l0Thumb0?.tap).toBe('Escape')
    expect(l0Thumb0?.hold).toBe('L2')

    const l1 = RECOMMENDED_CORNE_PRESET.layers[1].keys
    expect(l1.find((k) => k.id === 'R_R0_C2')?.tap).toBe('⌘X')
    expect(l1.find((k) => k.id === 'R_R0_C3')?.tap).toBe('⌘C')
    expect(l1.find((k) => k.id === 'R_R0_C4')?.tap).toBe('⌘V')
  })

  it('analyzes presets dynamically in analyzeCornePreset', () => {
    expect(analyzeCornePreset(CURRENT_CORNE_PRESET, CORNE_DRILLS)).toEqual(CORNE_IMPROVEMENTS)

    const recFindings = analyzeCornePreset(RECOMMENDED_CORNE_PRESET, CORNE_DRILLS)
    expect(recFindings).toHaveLength(1)
    expect(recFindings[0].id).toBe('preset-optimized')

    const stripped = clonePreset(RECOMMENDED_CORNE_PRESET, {
      id: 'custom-stripped',
      name: 'Stripped',
    })
    stripped.layers[0].keys = stripped.layers[0].keys.map((k) =>
      k.tap === 'q' ? { ...k, tap: '', legend: '' } : k,
    )
    const strippedFindings = analyzeCornePreset(stripped, CORNE_DRILLS)
    expect(strippedFindings.some((f) => f.id === 'unmapped-drill-chars')).toBe(true)
  })
})
