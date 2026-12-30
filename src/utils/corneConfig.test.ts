import { describe, expect, it } from 'vitest'
import { clonePreset, CURRENT_CORNE_PRESET, findCharChord } from '../data/corneKeymap'
import {
  exportCornePresetJson,
  parseCorneConfigImport,
  parseQmkKeycode,
  updatePresetKey,
} from './corneConfig'

describe('corneConfig utilities', () => {
  it('round-trips VimProf JSON export and import with custom key edits', () => {
    const base = clonePreset(CURRENT_CORNE_PRESET, {
      id: 'custom-test',
      name: 'My Custom Corne',
    })
    const edited = updatePresetKey(base, 0, 'L_INNER_0', {
      tap: '-',
      shiftTap: '_',
      legend: '-',
      shiftLegend: '_',
    })

    const exported = exportCornePresetJson(edited)
    const { preset, source, warnings } = parseCorneConfigImport(exported, 'Imported Name')

    expect(source).toBe('vimprof')
    expect(warnings).toHaveLength(0)
    expect(preset.isCustom).toBe(true)
    expect(preset.name).toBe('Imported Name')
    expect(preset.layers[0].keys.find((k) => k.id === 'L_INNER_0')?.tap).toBe('-')
    expect(preset.layers[0].keys.find((k) => k.id === 'L_INNER_0')?.shiftTap).toBe('_')
  })

  it('parses QMK and Vial keycodes accurately', () => {
    expect(parseQmkKeycode('KC_A')).toEqual({ tap: 'a', legend: 'a' })
    expect(parseQmkKeycode('KC_TRNS')).toEqual({ tap: '▽', legend: '▽' })
    expect(parseQmkKeycode('KC_NO')).toEqual({ tap: '', legend: '' })
    expect(parseQmkKeycode('LGUI_T(KC_A)')).toEqual({
      tap: 'a',
      legend: 'a',
      hold: 'LGui',
    })
    expect(parseQmkKeycode('LSFT_T(KC_T)')).toEqual({
      tap: 't',
      legend: 't',
      hold: 'LSft',
    })
    expect(parseQmkKeycode('LT1(KC_SPC)')).toEqual({
      tap: ' ',
      legend: 'Space',
      hold: 'L1',
    })
    expect(parseQmkKeycode('LT(2, KC_ESC)')).toEqual({
      tap: 'Escape',
      shiftTap: '~',
      legend: 'Esc',
      shiftLegend: '~',
      hold: 'L2',
    })
    expect(parseQmkKeycode('MO(3)')).toEqual({
      tap: '',
      hold: 'L3',
      legend: 'L3',
    })
  })

  it('imports a Vial (.vil) layout into a 6-layer 46-key preset', () => {
    const vil = {
      version: 1,
      layout: [
        [
          ['KC_ESC', 'KC_Q', 'KC_W', 'KC_E', 'KC_R', 'KC_T', 'KC_MINS'],
          ['KC_TAB', 'LGUI_T(KC_A)', 'LALT_T(KC_S)', 'LCTL_T(KC_D)', 'LSFT_T(KC_F)', 'KC_G', 'KC_EQL'],
          ['KC_LSFT', 'KC_Z', 'KC_X', 'KC_C', 'KC_V', 'KC_B'],
          ['LT2(KC_ESC)', 'LT1(KC_SPC)', 'KC_ENT'],
          ['KC_Y', 'KC_U', 'KC_I', 'KC_O', 'KC_P', 'KC_BSPC'],
          ['KC_H', 'RSFT_T(KC_J)', 'RCTL_T(KC_K)', 'RALT_T(KC_L)', 'RGUI_T(KC_SCLN)', 'KC_QUOT'],
          ['KC_N', 'KC_M', 'KC_COMM', 'KC_DOT', 'KC_SLSH', 'KC_NO'],
          ['KC_ENT', 'LT3(KC_BSPC)', 'KC_DEL'],
        ],
        [
          ['KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS'],
          ['KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS'],
          ['KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS'],
          ['KC_TRNS', 'KC_TRNS', 'KC_TRNS'],
          ['KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS'],
          ['KC_TRNS', 'KC_LEFT', 'KC_DOWN', 'KC_UP', 'KC_RGHT', 'KC_TRNS'],
          ['KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS', 'KC_TRNS'],
          ['KC_TRNS', 'KC_TRNS', 'KC_TRNS'],
        ],
      ],
    }

    const { preset, source } = parseCorneConfigImport(JSON.stringify(vil), 'Vial QWERTY')
    expect(source).toBe('vial')
    expect(preset.name).toBe('Vial QWERTY')
    expect(preset.layers[0].keys).toHaveLength(46)
    expect(preset.layers[0].keys.find((k) => k.id === 'L_R0_C3')?.tap).toBe('e')
    expect(preset.layers[0].keys.find((k) => k.id === 'L_INNER_0')?.tap).toBe('-')

    // Bilateral Shift should resolve to R_R1_C1 (j / RSft) for left-hand 'E'
    const chordE = findCharChord('E', preset)
    expect(chordE?.layer).toBe(0)
    expect(chordE?.holdKeyIds).toContain('R_R1_C1')
  })

  it('throws descriptive errors on invalid JSON or unrecognized formats', () => {
    expect(() => parseCorneConfigImport('{not-json')).toThrow(/Invalid JSON/i)
    expect(() => parseCorneConfigImport('{"foo":"bar"}')).toThrow(/Unrecognized config format/i)
  })
})
