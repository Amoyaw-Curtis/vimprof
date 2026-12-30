import {
  clonePreset,
  CORNE_LAYER_IDS,
  CorneKeyDef,
  CorneLayerDef,
  CorneLayerId,
  CornePreset,
  CURRENT_CORNE_PRESET,
} from '../data/corneKeymap'

export const CUSTOM_CORNE_STORAGE_KEY = 'vimprof_corne_custom_presets_v1'
export const ACTIVE_CORNE_PRESET_KEY = 'vimprof_corne_active_preset_v1'

export type CorneKeyPatch = Partial<
  Pick<CorneKeyDef, 'tap' | 'shiftTap' | 'hold' | 'legend' | 'shiftLegend'>
>

export function loadCustomCornePresets(): CornePreset[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CORNE_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is CornePreset => Boolean(item && typeof item === 'object' && item.layers))
      .map((item) => normalizeCornePreset(item, item.id, item.name))
  } catch {
    return []
  }
}

export function saveCustomCornePresets(presets: CornePreset[]): void {
  try {
    localStorage.setItem(CUSTOM_CORNE_STORAGE_KEY, JSON.stringify(presets))
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveCornePresetId(): string {
  try {
    return localStorage.getItem(ACTIVE_CORNE_PRESET_KEY) ?? 'current'
  } catch {
    return 'current'
  }
}

export function saveActiveCornePresetId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_CORNE_PRESET_KEY, id)
  } catch {
    // Ignore storage quota errors
  }
}

export function updatePresetKey(
  preset: CornePreset,
  layerId: CorneLayerId,
  keyId: string,
  patch: CorneKeyPatch,
): CornePreset {
  const layer = preset.layers[layerId]
  return {
    ...preset,
    layers: {
      ...preset.layers,
      [layerId]: {
        ...layer,
        keys: layer.keys.map((k) => (k.id === keyId ? { ...k, ...patch } : k)),
      },
    },
  }
}

export function exportCornePresetJson(preset: CornePreset): string {
  return JSON.stringify(
    {
      format: 'vimprof-corne-v1',
      preset,
    },
    null,
    2,
  )
}

export interface ParsedKeycode {
  tap: string
  shiftTap?: string
  hold?: string
  legend?: string
  shiftLegend?: string
}

const DIGIT_SHIFT: Record<string, string> = {
  '1': '!',
  '2': '@',
  '3': '#',
  '4': '$',
  '5': '%',
  '6': '^',
  '7': '&',
  '8': '*',
  '9': '(',
  '0': ')',
}

const BASIC_KEYCODES: Record<string, ParsedKeycode> = {
  KC_TRNS: { tap: '▽', legend: '▽' },
  _______: { tap: '▽', legend: '▽' },
  KC_NO: { tap: '', legend: '' },
  XXXXXXX: { tap: '', legend: '' },
  '-1': { tap: '', legend: '' },
  KC_SPC: { tap: ' ', legend: 'Space' },
  KC_SPACE: { tap: ' ', legend: 'Space' },
  KC_ENT: { tap: '\n', legend: 'Enter' },
  KC_ENTER: { tap: '\n', legend: 'Enter' },
  KC_TAB: { tap: '\t', legend: 'Tab' },
  KC_BSPC: { tap: 'Backspace', legend: 'Bksp' },
  KC_DEL: { tap: 'Delete', legend: 'Del' },
  KC_ESC: { tap: 'Escape', shiftTap: '~', legend: 'Esc', shiftLegend: '~' },
  KC_SCLN: { tap: ';', shiftTap: ':', legend: ';', shiftLegend: ':' },
  KC_QUOT: { tap: "'", shiftTap: '"', legend: "'", shiftLegend: '"' },
  KC_COMM: { tap: ',', shiftTap: '<', legend: ',', shiftLegend: '<' },
  KC_DOT: { tap: '.', shiftTap: '>', legend: '.', shiftLegend: '>' },
  KC_SLSH: { tap: '/', shiftTap: '?', legend: '/', shiftLegend: '?' },
  KC_MINS: { tap: '-', shiftTap: '_', legend: '-', shiftLegend: '_' },
  KC_EQL: { tap: '=', shiftTap: '+', legend: '=', shiftLegend: '+' },
  KC_LBRC: { tap: '[', shiftTap: '{', legend: '[', shiftLegend: '{' },
  KC_RBRC: { tap: ']', shiftTap: '}', legend: ']', shiftLegend: '}' },
  KC_BSLS: { tap: '\\', shiftTap: '|', legend: '\\', shiftLegend: '|' },
  KC_GRV: { tap: '`', shiftTap: '~', legend: '`', shiftLegend: '~' },
  // Shifted aliases
  KC_LCBR: { tap: '{', legend: '{' },
  KC_RCBR: { tap: '}', legend: '}' },
  KC_LPRN: { tap: '(', legend: '(' },
  KC_RPRN: { tap: ')', legend: ')' },
  KC_EXLM: { tap: '!', legend: '!' },
  KC_AT: { tap: '@', legend: '@' },
  KC_HASH: { tap: '#', legend: '#' },
  KC_DLR: { tap: '$', legend: '$' },
  KC_PERC: { tap: '%', legend: '%' },
  KC_CIRC: { tap: '^', legend: '^' },
  KC_AMPR: { tap: '&', legend: '&' },
  KC_ASTR: { tap: '*', legend: '*' },
  KC_PLUS: { tap: '+', legend: '+' },
  KC_UNDS: { tap: '_', legend: '_' },
  KC_PIPE: { tap: '|', legend: '|' },
  KC_COLN: { tap: ':', legend: ':' },
  KC_TILD: { tap: '~', legend: '~' },
  KC_DQUO: { tap: '"', legend: '"' },
  KC_LABK: { tap: '<', legend: '<' },
  KC_RABK: { tap: '>', legend: '>' },
  KC_QUES: { tap: '?', legend: '?' },
  // Navigation & modifiers
  KC_LEFT: { tap: 'ArrowLeft', legend: 'Left' },
  KC_RGHT: { tap: 'ArrowRight', legend: 'Right' },
  KC_UP: { tap: 'ArrowUp', legend: 'Up' },
  KC_DOWN: { tap: 'ArrowDown', legend: 'Down' },
  KC_HOME: { tap: 'Home', legend: 'Home' },
  KC_END: { tap: 'End', legend: 'End' },
  KC_PGUP: { tap: 'PgUp', legend: 'PgUp' },
  KC_PGDN: { tap: 'PgDn', legend: 'PgDn' },
  KC_INS: { tap: 'Ins', legend: 'Ins' },
  KC_LSFT: { tap: 'LSft', hold: 'LSft', legend: 'LSft' },
  KC_RSFT: { tap: 'RSft', hold: 'RSft', legend: 'RSft' },
  KC_LCTL: { tap: 'LCtl', hold: 'LCtl', legend: 'LCtl' },
  KC_RCTL: { tap: 'RCtl', hold: 'RCtl', legend: 'RCtl' },
  KC_LALT: { tap: 'LAlt', hold: 'LAlt', legend: 'LAlt' },
  KC_RALT: { tap: 'RAlt', hold: 'RAlt', legend: 'RAlt' },
  KC_LGUI: { tap: 'LGui', hold: 'LGui', legend: 'LGui' },
  KC_RGUI: { tap: 'RGui', hold: 'RGui', legend: 'RGui' },
}

const MOD_TAP_LABELS: Record<string, string> = {
  LGUI_T: 'LGui',
  RGUI_T: 'RGui',
  LALT_T: 'LAlt',
  RALT_T: 'RAlt',
  LCTL_T: 'LCtl',
  RCTL_T: 'RCtl',
  LSFT_T: 'LSft',
  RSFT_T: 'RSft',
}

export function parseQmkKeycode(rawCode: unknown): ParsedKeycode {
  if (rawCode === null || rawCode === undefined || rawCode === -1) {
    return { tap: '', legend: '' }
  }
  const code = String(rawCode).trim()
  if (!code) return { tap: '', legend: '' }

  if (BASIC_KEYCODES[code]) {
    return { ...BASIC_KEYCODES[code] }
  }

  // KC_A .. KC_Z
  const alphaMatch = /^KC_([A-Z])$/.exec(code)
  if (alphaMatch) {
    const ch = alphaMatch[1].toLowerCase()
    return { tap: ch, legend: ch }
  }

  // KC_0 .. KC_9
  const digitMatch = /^KC_([0-9])$/.exec(code)
  if (digitMatch) {
    const d = digitMatch[1]
    return { tap: d, shiftTap: DIGIT_SHIFT[d], legend: d }
  }

  // KC_F1 .. KC_F24
  const fnMatch = /^KC_(F\d{1,2})$/.exec(code)
  if (fnMatch) {
    return { tap: fnMatch[1], legend: fnMatch[1] }
  }

  // Mod-tap: LGUI_T(KC_A)
  const modTapMatch = /^([LR](?:GUI|ALT|CTL|SFT)_T)\((.+)\)$/.exec(code)
  if (modTapMatch) {
    const inner = parseQmkKeycode(modTapMatch[2])
    return {
      ...inner,
      hold: MOD_TAP_LABELS[modTapMatch[1]],
    }
  }

  // Layer-tap: LT1(KC_SPC) or LT(2, KC_ESC)
  const ltShortMatch = /^LT(\d+)\((.+)\)$/.exec(code)
  if (ltShortMatch) {
    const inner = parseQmkKeycode(ltShortMatch[2])
    return {
      ...inner,
      hold: `L${ltShortMatch[1]}`,
    }
  }

  const ltLongMatch = /^LT\((\d+)\s*,\s*(.+)\)$/.exec(code)
  if (ltLongMatch) {
    const inner = parseQmkKeycode(ltLongMatch[2])
    return {
      ...inner,
      hold: `L${ltLongMatch[1]}`,
    }
  }

  // Momentary layer: MO(n)
  const moMatch = /^MO\((\d+)\)$/.exec(code)
  if (moMatch) {
    const label = `L${moMatch[1]}`
    return { tap: '', hold: label, legend: label }
  }

  // Tap-dance: TD(n)
  const tdMatch = /^TD\((\d+)\)$/.exec(code)
  if (tdMatch) {
    return { tap: `TD(${tdMatch[1]})`, legend: `TD(${tdMatch[1]})` }
  }

  // Modified keycodes: LGUI(KC_C), LCTL(KC_X), LSFT(KC_1)
  const lguiMatch = /^[LR]GUI\((.+)\)$/.exec(code)
  if (lguiMatch) {
    const inner = parseQmkKeycode(lguiMatch[1])
    const label = `⌘${(inner.legend ?? inner.tap).toUpperCase()}`
    return { tap: label, legend: label }
  }

  const lctlMatch = /^[LR]CTL\((.+)\)$/.exec(code)
  if (lctlMatch) {
    const inner = parseQmkKeycode(lctlMatch[1])
    const label = `C-${(inner.legend ?? inner.tap).toUpperCase()}`
    return { tap: label, legend: label }
  }

  const lsftMatch = /^[LR]SFT\((.+)\)$/.exec(code)
  if (lsftMatch) {
    const inner = parseQmkKeycode(lsftMatch[1])
    const shifted = inner.shiftTap ?? inner.tap.toUpperCase()
    return { tap: shifted, legend: shifted }
  }

  const stripped = code.replace(/^KC_/, '')
  return { tap: stripped, legend: stripped }
}

function normalizeCornePreset(
  rawPreset: Partial<CornePreset>,
  id: string,
  name?: string,
): CornePreset {
  const base = clonePreset(CURRENT_CORNE_PRESET, {
    id,
    name: (name ?? rawPreset.name ?? 'Custom Corne').trim() || 'Custom Corne',
    description: rawPreset.description ?? 'Custom Corne v4 keymap configuration.',
  })

  for (const layerId of CORNE_LAYER_IDS) {
    const rawLayer = rawPreset.layers?.[layerId] as Partial<CorneLayerDef> | undefined
    if (!rawLayer) continue

    const baseLayer = base.layers[layerId]
    const keyMap = new Map<string, Partial<CorneKeyDef>>()
    if (Array.isArray(rawLayer.keys)) {
      for (const k of rawLayer.keys) {
        if (k && typeof k.id === 'string') {
          keyMap.set(k.id, k)
        }
      }
    }

    base.layers[layerId] = {
      ...baseLayer,
      name: typeof rawLayer.name === 'string' ? rawLayer.name : baseLayer.name,
      shortName: typeof rawLayer.shortName === 'string' ? rawLayer.shortName : baseLayer.shortName,
      trigger: typeof rawLayer.trigger === 'string' ? rawLayer.trigger : baseLayer.trigger,
      keys: baseLayer.keys.map((templateKey) => {
        const override = keyMap.get(templateKey.id)
        if (!override) return templateKey
        return {
          ...templateKey,
          tap: typeof override.tap === 'string' ? override.tap : templateKey.tap,
          shiftTap: typeof override.shiftTap === 'string' ? override.shiftTap : undefined,
          hold: typeof override.hold === 'string' ? override.hold : undefined,
          legend: typeof override.legend === 'string' ? override.legend : undefined,
          shiftLegend: typeof override.shiftLegend === 'string' ? override.shiftLegend : undefined,
        }
      }),
    }
  }

  return base
}

function buildPresetFromVialLayout(
  layout: unknown[],
  id: string,
  name: string,
): { preset: CornePreset; warnings: string[] } {
  const warnings: string[] = []
  if (layout.length > 6) {
    warnings.push(`Vial file has ${layout.length} layers; imported the first 6 layers (L0–L5).`)
  }

  const preset = clonePreset(CURRENT_CORNE_PRESET, {
    id,
    name,
    description: 'Imported from Vial (.vil) keymap file.',
  })

  for (const layerId of CORNE_LAYER_IDS) {
    const rawLayer = layout[layerId]
    if (!Array.isArray(rawLayer)) continue
    if (rawLayer.length < 8) {
      warnings.push(`Layer ${layerId} has ${rawLayer.length} rows (expected 8 for Corne v4).`)
    }

    const updates = new Map<string, ParsedKeycode>()
    const setKey = (keyId: string, rawCode: unknown) => {
      updates.set(keyId, parseQmkKeycode(rawCode))
    }

    // Left main rows (0..2) + optional inner column (col 6 in rows 0..1)
    for (let row = 0; row < 3; row++) {
      const rowArr = Array.isArray(rawLayer[row]) ? (rawLayer[row] as unknown[]) : []
      for (let col = 0; col < 6; col++) {
        if (col < rowArr.length) setKey(`L_R${row}_C${col}`, rowArr[col])
      }
      if (row < 2 && rowArr.length > 6) {
        setKey(`L_INNER_${row}`, rowArr[6])
      }
    }

    // Left thumbs (row 3)
    const leftThumbs = Array.isArray(rawLayer[3]) ? (rawLayer[3] as unknown[]) : []
    for (let col = 0; col < 3; col++) {
      const val = leftThumbs[col] ?? leftThumbs[col + 3]
      if (val !== undefined) setKey(`L_THUMB_${col}`, val)
    }

    // Right main rows (4..6) + optional inner column
    for (let row = 0; row < 3; row++) {
      const rowArr = Array.isArray(rawLayer[row + 4]) ? (rawLayer[row + 4] as unknown[]) : []
      const hasInnerPrefix = row < 2 && rowArr.length > 6
      const colOffset = hasInnerPrefix ? 1 : 0
      if (hasInnerPrefix) {
        setKey(`R_INNER_${row}`, rowArr[0])
      }
      for (let col = 0; col < 6; col++) {
        if (col + colOffset < rowArr.length) {
          setKey(`R_R${row}_C${col}`, rowArr[col + colOffset])
        }
      }
    }

    // Right thumbs (row 7)
    const rightThumbs = Array.isArray(rawLayer[7]) ? (rawLayer[7] as unknown[]) : []
    for (let col = 0; col < 3; col++) {
      if (col < rightThumbs.length) setKey(`R_THUMB_${col}`, rightThumbs[col])
    }

    preset.layers[layerId] = {
      ...preset.layers[layerId],
      keys: preset.layers[layerId].keys.map((k) => {
        const parsed = updates.get(k.id)
        if (!parsed) return k
        return {
          ...k,
          tap: parsed.tap,
          shiftTap: parsed.shiftTap,
          hold: parsed.hold,
          legend: parsed.legend,
          shiftLegend: parsed.shiftLegend,
        }
      }),
    }
  }

  return { preset, warnings }
}

export function parseCorneConfigImport(
  raw: string,
  fallbackName = 'Imported Corne',
): { preset: CornePreset; source: 'vimprof' | 'vial'; warnings: string[] } {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('Invalid JSON. Please check the file or pasted content.')
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Unrecognized config format. Expected a VimProf JSON export or a Vial (.vil) file.')
  }

  const record = parsed as Record<string, unknown>
  const newId = `custom-${Date.now().toString(36)}`

  // VimProf export format
  if (record.format === 'vimprof-corne-v1' && record.preset && typeof record.preset === 'object') {
    const presetObj = record.preset as Partial<CornePreset>
    return {
      preset: normalizeCornePreset(presetObj, newId, fallbackName || presetObj.name),
      source: 'vimprof',
      warnings: [],
    }
  }

  // Raw VimProf preset object
  if (record.layers && typeof record.layers === 'object') {
    const presetObj = record as Partial<CornePreset>
    return {
      preset: normalizeCornePreset(presetObj, newId, fallbackName || presetObj.name),
      source: 'vimprof',
      warnings: [],
    }
  }

  // Vial .vil format
  if (Array.isArray(record.layout)) {
    const { preset, warnings } = buildPresetFromVialLayout(
      record.layout,
      newId,
      fallbackName.trim() || 'Imported Vial Corne',
    )
    return {
      preset,
      source: 'vial',
      warnings,
    }
  }

  throw new Error('Unrecognized config format. Expected a VimProf JSON export or a Vial (.vil) file.')
}
