export type CornePresetId = 'current' | 'recommended' | 'qwerty'
export type CorneLayerId = 0 | 1 | 2 | 3 | 4 | 5
export type FingerZone = 'pinky' | 'ring' | 'middle' | 'index' | 'thumb'

export interface CorneKeyDef {
  id: string
  hand: 'left' | 'right'
  section: 'main' | 'inner' | 'thumb'
  row: number
  col: number
  finger: FingerZone
  tap: string
  shiftTap?: string
  hold?: string
  legend?: string
  shiftLegend?: string
}

export interface CorneLayerDef {
  id: CorneLayerId
  name: string
  shortName: string
  trigger: string
  keys: CorneKeyDef[]
}

export interface CornePreset {
  id: string
  name: string
  description: string
  isCustom?: boolean
  layers: Record<CorneLayerId, CorneLayerDef>
}

export const CORNE_LAYER_IDS: CorneLayerId[] = [0, 1, 2, 3, 4, 5]

export interface CharChord {
  char: string
  layer: CorneLayerId
  tapKeyId: string
  holdKeyIds: string[]
  instruction: string
}

export interface CorneImprovement {
  id: string
  title: string
  problem: string
  fix: string
  impact: string
}

type KeySeed = Omit<CorneKeyDef, 'id' | 'hand' | 'section' | 'row' | 'col' | 'finger'>

const LEFT_COL_FINGERS: FingerZone[] = ['pinky', 'pinky', 'ring', 'middle', 'index', 'index']
const RIGHT_COL_FINGERS: FingerZone[] = ['index', 'index', 'middle', 'ring', 'pinky', 'pinky']

function buildHalf(
  hand: 'left' | 'right',
  mainRows: [KeySeed[], KeySeed[], KeySeed[]],
  inner: [KeySeed, KeySeed],
  thumbs: [KeySeed, KeySeed, KeySeed],
): CorneKeyDef[] {
  const prefix = hand === 'left' ? 'L' : 'R'
  const colFingers = hand === 'left' ? LEFT_COL_FINGERS : RIGHT_COL_FINGERS
  const keys: CorneKeyDef[] = []

  mainRows.forEach((rowKeys, row) => {
    rowKeys.forEach((seed, col) => {
      keys.push({
        id: `${prefix}_R${row}_C${col}`,
        hand,
        section: 'main',
        row,
        col,
        finger: colFingers[col],
        ...seed,
      })
    })
  })

  inner.forEach((seed, row) => {
    keys.push({
      id: `${prefix}_INNER_${row}`,
      hand,
      section: 'inner',
      row,
      col: hand === 'left' ? 6 : -1,
      finger: 'index',
      ...seed,
    })
  })

  thumbs.forEach((seed, col) => {
    keys.push({
      id: `${prefix}_THUMB_${col}`,
      hand,
      section: 'thumb',
      row: 3,
      col,
      finger: 'thumb',
      ...seed,
    })
  })

  return keys
}

function buildLayer(
  id: CorneLayerId,
  name: string,
  shortName: string,
  trigger: string,
  left: { main: [KeySeed[], KeySeed[], KeySeed[]]; inner: [KeySeed, KeySeed]; thumbs: [KeySeed, KeySeed, KeySeed] },
  right: { main: [KeySeed[], KeySeed[], KeySeed[]]; inner: [KeySeed, KeySeed]; thumbs: [KeySeed, KeySeed, KeySeed] },
): CorneLayerDef {
  return {
    id,
    name,
    shortName,
    trigger,
    keys: [
      ...buildHalf('left', left.main, left.inner, left.thumbs),
      ...buildHalf('right', right.main, right.inner, right.thumbs),
    ],
  }
}

const T = (tap: string, legend?: string): KeySeed => ({ tap, legend: legend ?? tap })
const TRNS: KeySeed = { tap: '▽', legend: '▽' }
const EMPTY: KeySeed = { tap: '', legend: '' }

const LAYER_0_CURRENT = buildLayer(
  0,
  'Base (Colemak-DH)',
  'L0 Base',
  'Default Layer',
  {
    main: [
      [
        { tap: 'Escape', shiftTap: '~', legend: 'Esc', shiftLegend: '~' },
        T('q'),
        T('w'),
        T('f'),
        T('p'),
        T('b'),
      ],
      [
        { tap: '\t', legend: 'Tab' },
        { tap: 'a', hold: 'LGui' },
        { tap: 'r', hold: 'LAlt' },
        { tap: 's', hold: 'LCtl' },
        { tap: 't', hold: 'LSft' },
        T('g'),
      ],
      [
        { tap: 'Backspace', hold: 'LSft', legend: 'Bksp' },
        T('z'),
        T('x'),
        T('c'),
        T('d'),
        T('v'),
      ],
    ],
    inner: [T('ArrowRight', 'Right'), T('ArrowLeft', 'Left')],
    thumbs: [
      { tap: 'TD(0)', hold: 'L2', legend: 'TD(0)' },
      { tap: ' ', hold: 'L1', legend: 'Space' },
      { tap: '\n', hold: 'LAlt', legend: 'Enter' },
    ],
  },
  {
    main: [
      [
        T('j'),
        T('l'),
        T('u'),
        T('y'),
        { tap: ';', shiftTap: ':', legend: ';', shiftLegend: ':' },
        { tap: '`', shiftTap: '~', hold: 'LSft', legend: '`', shiftLegend: '~' },
      ],
      [
        T('m'),
        { tap: 'n', hold: 'RSft' },
        { tap: 'e', hold: 'RCtl' },
        { tap: 'i', hold: 'LAlt' },
        { tap: 'o', hold: 'LGui' },
        { tap: "'", shiftTap: '"', legend: "'", shiftLegend: '"' },
      ],
      [
        T('k'),
        T('h'),
        { tap: ',', shiftTap: '<', legend: ',', shiftLegend: '<' },
        { tap: '.', shiftTap: '>', hold: 'RAlt', legend: '.', shiftLegend: '>' },
        { tap: '/', shiftTap: '?', legend: '/', shiftLegend: '?' },
        EMPTY,
      ],
    ],
    inner: [T('ArrowUp', 'Up'), T('ArrowDown', 'Down')],
    thumbs: [
      { tap: '\n', legend: 'Enter' },
      { tap: 'Backspace', hold: 'L3', legend: 'Bksp' },
      { tap: 'Delete', hold: 'L5', legend: 'Del' },
    ],
  },
)

const LAYER_1_CURRENT = buildLayer(
  1,
  'Nav & Mouse',
  'L1 Nav',
  'Hold L-Thumb Space (LT 1)',
  {
    main: [
      [T('F12'), TRNS, T('.'), T('LCtl'), T('C-Dn'), T('C-Up')],
      [TRNS, T('⌘A'), T('⌘/'), T('/'), T('Bksp'), T('Del')],
      [TRNS, T('⌘Z'), T('RAlt'), T('WhDn'), T('MsL'), T('MsR')],
    ],
    inner: [T('WhUp'), T('WhDn')],
    thumbs: [TRNS, TRNS, T('.')],
  },
  {
    main: [
      [T('Again'), T('Undo'), T('C-X'), T('C-C'), T('C-V'), T('Ms3')],
      [TRNS, T('Left'), T('Down'), T('Up'), T('Right'), T('Ms2')],
      [T('Ins'), T('Home'), T('PgDn'), T('PgUp'), T('End'), T('Ms1')],
    ],
    inner: [T('MsUp'), T('MsDn')],
    thumbs: [TRNS, TRNS, TRNS],
  },
)

const LAYER_2_CURRENT = buildLayer(
  2,
  'Symbols & Media',
  'L2 Sym',
  'L-Thumb TD(0)',
  {
    main: [
      [T('Vol+'), T('{'), T('&'), T('*'), T('('), T('+')],
      [T('Vol-'), T(':'), T('$'), T('%'), T('^'), T('_')],
      [T('LGui'), T('}'), T('!'), T('@'), T('#'), T('|')],
    ],
    inner: [TRNS, TRNS],
    thumbs: [EMPTY, T(')'), T('`')],
  },
  {
    main: [
      [T('RGB'), T('Mod+'), T('Hue+'), T('Sat+'), T('Sat-'), T('Boot')],
      [T('Prev'), T('LSft'), T('LCtl'), T('LAlt'), T('Next'), TRNS],
      [T('Bri+'), T('Mod-'), T('Hue-'), T('RAlt'), T('Bri-'), TRNS],
    ],
    inner: [TRNS, TRNS],
    thumbs: [T('Stop'), T('Play'), T('Mute')],
  },
)

const LAYER_3_CURRENT = buildLayer(
  3,
  'Numbers & Brackets',
  'L3 Num',
  'Hold R-Thumb Bksp (LT 3)',
  {
    main: [
      [TRNS, T('['), T('7'), T('8'), T('9'), T('=')],
      [TRNS, T(';'), T('4'), T('5'), T('6'), T('-')],
      [TRNS, T(']'), T('1'), T('2'), T('3'), T('\\')],
    ],
    inner: [TRNS, TRNS],
    thumbs: [T(','), T('0'), T('.')],
  },
  {
    main: [
      [T('@'), T('_'), { tap: '`', hold: 'LSft' }, EMPTY, EMPTY, EMPTY],
      [T("'"), TRNS, TRNS, TRNS, TRNS, EMPTY],
      [T('\\'), T('JYEN'), EMPTY, T('RAlt'), EMPTY, EMPTY],
    ],
    inner: [TRNS, TRNS],
    thumbs: [T('\n', 'Enter'), TRNS, TRNS],
  },
)

const LAYER_4_CURRENT = buildLayer(
  4,
  'QWERTY Overlay',
  'L4 QWT',
  'Layer 4 Toggle',
  {
    main: [
      [TRNS, TRNS, TRNS, T('e'), T('r'), T('t')],
      [TRNS, TRNS, { tap: 's', hold: 'LAlt' }, { tap: 'd', hold: 'LCtl' }, { tap: 'f', hold: 'LSft' }, T('g')],
      [TRNS, TRNS, TRNS, TRNS, T('v'), T('b')],
    ],
    inner: [TRNS, TRNS],
    thumbs: [TRNS, TRNS, TRNS],
  },
  {
    main: [
      [T('y'), T('u'), T('i'), T('o'), T('p'), TRNS],
      [T('h'), { tap: 'j', hold: 'RSft' }, { tap: 'k', hold: 'RCtl' }, { tap: 'l', hold: 'LAlt' }, { tap: ';', hold: 'RGui' }, TRNS],
      [T('n'), T('m'), TRNS, TRNS, TRNS, TRNS],
    ],
    inner: [TRNS, TRNS],
    thumbs: [TRNS, TRNS, TRNS],
  },
)

const LAYER_5_CURRENT = buildLayer(
  5,
  'Function Keys',
  'L5 Fn',
  'Hold R-Thumb Del (LT 5)',
  {
    main: [
      [T('Wake'), T('F12'), T('F7'), T('F8'), T('F9'), T('PrtSc')],
      [TRNS, T('F11'), T('F4'), T('F5'), T('F6'), T('ScrLk')],
      [T('Sleep'), T('F10'), T('F1'), T('F2'), T('F3'), T('Pause')],
    ],
    inner: [TRNS, TRNS],
    thumbs: [T('Menu'), T(' ', 'Space'), T('\t', 'Tab')],
  },
  {
    main: [
      [TRNS, TRNS, TRNS, TRNS, TRNS, T('Boot')],
      [TRNS, T('LSft'), T('LCtl'), T('LAlt'), T('LGui'), TRNS],
      [TRNS, TRNS, TRNS, T('RAlt'), TRNS, TRNS],
    ],
    inner: [TRNS, TRNS],
    thumbs: [TRNS, TRNS, TRNS],
  },
)

export const CURRENT_CORNE_PRESET: CornePreset = {
  id: 'current',
  name: 'My Corne v4',
  description: 'Exact 46-key Vial layout from your ~/Documents/corne screenshots.',
  layers: {
    0: LAYER_0_CURRENT,
    1: LAYER_1_CURRENT,
    2: LAYER_2_CURRENT,
    3: LAYER_3_CURRENT,
    4: LAYER_4_CURRENT,
    5: LAYER_5_CURRENT,
  },
}

function patchLayerKeys(
  layer: CorneLayerDef,
  updates: Record<string, Partial<CorneKeyDef>>,
  trigger?: string,
): CorneLayerDef {
  return {
    ...layer,
    trigger: trigger ?? layer.trigger,
    keys: layer.keys.map((k) => (updates[k.id] ? { ...k, ...updates[k.id] } : k)),
  }
}

export const RECOMMENDED_CORNE_PRESET: CornePreset = {
  id: 'recommended',
  name: 'Suggested Coding v4',
  description:
    'Maps L0 inner keys to - / _ and = / +, replaces TD(0) with LT(2, Esc) for zero-lag symbols & Vim Esc, and unifies macOS ⌘X/⌘C/⌘V.',
  layers: {
    0: patchLayerKeys(LAYER_0_CURRENT, {
      L_INNER_0: { tap: '-', legend: '-' },
      L_INNER_1: { tap: '_', legend: '_' },
      R_INNER_0: { tap: '=', legend: '=' },
      R_INNER_1: { tap: '+', legend: '+' },
      L_THUMB_0: { tap: 'Escape', hold: 'L2', legend: 'Esc' },
    }),
    1: patchLayerKeys(LAYER_1_CURRENT, {
      R_R0_C2: { tap: '⌘X', legend: '⌘X' },
      R_R0_C3: { tap: '⌘C', legend: '⌘C' },
      R_R0_C4: { tap: '⌘V', legend: '⌘V' },
    }),
    2: patchLayerKeys(
      LAYER_2_CURRENT,
      {},
      'Hold L-Thumb Esc (LT 2)',
    ),
    3: LAYER_3_CURRENT,
    4: LAYER_4_CURRENT,
    5: LAYER_5_CURRENT,
  },
}

export const QWERTY_CORNE_PRESET: CornePreset = {
  id: 'qwerty',
  name: 'Standard QWERTY',
  description:
    '46-key Corne v4 with QWERTY base, bilateral home-row mods (A/S/D/F & J/K/L/;), and coding symbol/number layers.',
  layers: {
    0: buildLayer(
      0,
      'Base (QWERTY)',
      'L0 Base',
      'Default Layer',
      {
        main: [
          [
            { tap: 'Escape', shiftTap: '~', legend: 'Esc', shiftLegend: '~' },
            T('q'),
            T('w'),
            T('e'),
            T('r'),
            T('t'),
          ],
          [
            { tap: '\t', legend: 'Tab' },
            { tap: 'a', hold: 'LGui' },
            { tap: 's', hold: 'LAlt' },
            { tap: 'd', hold: 'LCtl' },
            { tap: 'f', hold: 'LSft' },
            T('g'),
          ],
          [
            { tap: 'Backspace', hold: 'LSft', legend: 'Bksp' },
            T('z'),
            T('x'),
            T('c'),
            T('v'),
            T('b'),
          ],
        ],
        inner: [T('-'), T('_')],
        thumbs: [
          { tap: 'Escape', hold: 'L2', legend: 'Esc' },
          { tap: ' ', hold: 'L1', legend: 'Space' },
          { tap: '\n', hold: 'LAlt', legend: 'Enter' },
        ],
      },
      {
        main: [
          [
            T('y'),
            T('u'),
            T('i'),
            T('o'),
            T('p'),
            { tap: '`', shiftTap: '~', hold: 'LSft', legend: '`', shiftLegend: '~' },
          ],
          [
            T('h'),
            { tap: 'j', hold: 'RSft' },
            { tap: 'k', hold: 'RCtl' },
            { tap: 'l', hold: 'LAlt' },
            { tap: ';', shiftTap: ':', hold: 'LGui', legend: ';', shiftLegend: ':' },
            { tap: "'", shiftTap: '"', legend: "'", shiftLegend: '"' },
          ],
          [
            T('n'),
            T('m'),
            { tap: ',', shiftTap: '<', legend: ',', shiftLegend: '<' },
            { tap: '.', shiftTap: '>', hold: 'RAlt', legend: '.', shiftLegend: '>' },
            { tap: '/', shiftTap: '?', legend: '/', shiftLegend: '?' },
            EMPTY,
          ],
        ],
        inner: [T('='), T('+')],
        thumbs: [
          { tap: '\n', legend: 'Enter' },
          { tap: 'Backspace', hold: 'L3', legend: 'Bksp' },
          { tap: 'Delete', hold: 'L5', legend: 'Del' },
        ],
      },
    ),
    1: RECOMMENDED_CORNE_PRESET.layers[1],
    2: RECOMMENDED_CORNE_PRESET.layers[2],
    3: RECOMMENDED_CORNE_PRESET.layers[3],
    4: RECOMMENDED_CORNE_PRESET.layers[4],
    5: RECOMMENDED_CORNE_PRESET.layers[5],
  },
}

export const CORNE_PRESETS: Record<CornePresetId, CornePreset> = {
  current: CURRENT_CORNE_PRESET,
  recommended: RECOMMENDED_CORNE_PRESET,
  qwerty: QWERTY_CORNE_PRESET,
}

export const CORNE_IMPROVEMENTS: CorneImprovement[] = [
  {
    id: 'inner-keys-operators',
    title: 'Map Inner Corne v4 Keys to `- / _` and `= / +`',
    problem:
      'Your 4 inner keys on Layer 0 are currently Arrows, even though you already have Arrows on Layer 1 home row (`N E I O`).',
    fix: 'Bind `-` / `_` and `=` / `+` to the inner keys on Layer 0.',
    impact: 'Saves frequent layer holds for high-frequency coding operators like `=>`, `->`, `!==`, and `:=`.',
  },
  {
    id: 'replace-td0-lt2',
    title: 'Replace `TD(0)` with `LT(2, Esc)` on Left Thumb 0',
    problem:
      'Tap-Dance (`TD(0)`) adds tapping-term delay before activating Layer 2 symbols, and `Esc` is on the top-left pinky.',
    fix: 'Set Left Thumb 0 to `LT(2, KC_ESC)` (tap for `Esc`, hold for Layer 2 Symbols).',
    impact: 'Instant Vim mode-switching on your thumb + zero-lag symbol chords.',
  },
  {
    id: 'macos-clipboard-l1',
    title: 'Unify macOS `⌘X / ⌘C / ⌘V` on Layer 1',
    problem:
      'Layer 1 left hand uses `LGui` (`⌘A`, `⌘Z`, `⌘/`), while right hand uses `LCtl` (`C-X`, `C-C`, `C-V`).',
    fix: 'Switch `C-X`, `C-C`, `C-V` on Layer 1 right top row to `LGui` (`⌘X`, `⌘C`, `⌘V`).',
    impact: 'Consistent macOS clipboard shortcuts across both halves.',
  },
  {
    id: 'bilateral-homerow-mods',
    title: 'Keep Bilateral Home-Row Shift Habit',
    problem:
      'Using same-hand Shift (e.g., `T/LSft` + `W`) increases accidental mod-tap misfires.',
    fix: 'Always pair left-hand keys with `N/RSft` and right-hand keys with `T/LSft` (the playground enforces this).',
    impact: 'Cuts accidental uppercase/modifier misfires during fast CamelCase typing.',
  },
]

export function clonePreset(
  source: CornePreset,
  overrides: { id: string; name: string; description?: string },
): CornePreset {
  const layers = {} as Record<CorneLayerId, CorneLayerDef>
  for (const layerId of CORNE_LAYER_IDS) {
    const srcLayer = source.layers[layerId]
    layers[layerId] = {
      ...srcLayer,
      keys: srcLayer.keys.map((k) => ({ ...k })),
    }
  }
  return {
    id: overrides.id,
    name: overrides.name,
    description: overrides.description ?? source.description,
    isCustom: true,
    layers,
  }
}

function keyLabel(key: CorneKeyDef): string {
  return key.legend ?? key.tap
}

function isShiftKey(key: CorneKeyDef): boolean {
  const shiftRe = /^(L|R)?Sft$|^Shift$/i
  return Boolean((key.hold && shiftRe.test(key.hold)) || shiftRe.test(key.tap))
}

export function findCharChord(char: string, preset: CornePreset): CharChord | null {
  const l0 = preset.layers[0]

  // 1. Layer 0 direct tap (prefer Right Thumb for Backspace)
  const l0Direct =
    (char === 'Backspace'
      ? l0.keys.find((k) => k.id === 'R_THUMB_1' && k.tap === 'Backspace')
      : undefined) ?? l0.keys.find((k) => k.tap === char)
  if (l0Direct) {
    const label = char === ' ' ? 'Space' : char === '\n' ? 'Enter' : char === '\t' ? 'Tab' : keyLabel(l0Direct)
    return {
      char,
      layer: 0,
      tapKeyId: l0Direct.id,
      holdKeyIds: [],
      instruction: `Tap ${label} (${l0Direct.hand === 'left' ? 'L' : 'R'} ${l0Direct.finger})`,
    }
  }

  // 2. Layer 0 shifted tap (bilateral home-row Shift)
  const l0Shift = l0.keys.find(
    (k) => k.shiftTap === char || (k.tap.length === 1 && k.tap.toUpperCase() === char && k.tap !== char),
  )
  if (l0Shift) {
    const oppositeHand = l0Shift.hand === 'left' ? 'right' : 'left'
    const shiftKey =
      l0.keys.find((k) => k.hand === oppositeHand && k.row === 1 && isShiftKey(k)) ??
      l0.keys.find((k) => k.hand === oppositeHand && isShiftKey(k)) ??
      l0.keys.find((k) => isShiftKey(k))
    const shiftKeyId = shiftKey?.id ?? (l0Shift.hand === 'left' ? 'R_R1_C1' : 'L_R1_C4')
    const shiftLabel = shiftKey
      ? shiftKey.hold
        ? `${keyLabel(shiftKey)} (${shiftKey.hold})`
        : keyLabel(shiftKey)
      : l0Shift.hand === 'left'
        ? 'N (RSft)'
        : 'T (LSft)'
    return {
      char,
      layer: 0,
      tapKeyId: l0Shift.id,
      holdKeyIds: [shiftKeyId],
      instruction: `Hold ${shiftLabel} + Tap ${keyLabel(l0Shift)}`,
    }
  }

  // 3. Secondary layers (check L3 numbers/brackets and L2 symbols first, then L1/L4/L5)
  const secondaryLayers: CorneLayerId[] = [3, 2, 1, 4, 5]
  for (const layerId of secondaryLayers) {
    const layerKey = preset.layers[layerId].keys.find((k) => k.tap === char)
    if (!layerKey) continue

    const triggerTag = `L${layerId}`
    const triggerKey =
      l0.keys.find(
        (k) => k.hold === triggerTag || k.tap === triggerTag || k.hold === `MO(${layerId})`,
      ) ??
      (layerId === 3
        ? l0.keys.find((k) => k.id === 'R_THUMB_1')
        : layerId === 2
          ? l0.keys.find((k) => k.id === 'L_THUMB_0')
          : undefined)

    const triggerLabel = triggerKey ? `${keyLabel(triggerKey)} (${triggerTag})` : triggerTag
    return {
      char,
      layer: layerId,
      tapKeyId: layerKey.id,
      holdKeyIds: triggerKey ? [triggerKey.id] : [],
      instruction: `Hold ${triggerLabel} + Tap ${keyLabel(layerKey)}`,
    }
  }

  return null
}

export function analyzeCornePreset(
  preset: CornePreset,
  drills: Array<{ prompts: string[] }> = [],
): CorneImprovement[] {
  if (preset.id === 'current') {
    return CORNE_IMPROVEMENTS
  }

  const findings: CorneImprovement[] = []
  const l0 = preset.layers[0]

  // 1. Check for unmapped drill characters
  const missingChars: string[] = []
  const seen = new Set<string>()
  for (const drill of drills) {
    for (const prompt of drill.prompts) {
      for (const ch of prompt) {
        if (seen.has(ch)) continue
        seen.add(ch)
        if (!findCharChord(ch, preset)) {
          missingChars.push(ch === ' ' ? 'Space' : ch)
        }
      }
    }
  }
  if (missingChars.length > 0) {
    const preview = missingChars.slice(0, 10).join(', ')
    const extra = missingChars.length > 10 ? ` (+${missingChars.length - 10} more)` : ''
    findings.push({
      id: 'unmapped-drill-chars',
      title: `${missingChars.length} Drill Character(s) Unmapped`,
      problem: `These characters are missing from your active keymap: ${preview}${extra}.`,
      fix: 'Use Edit Keys to bind them on Layer 0, Layer 2 (Symbols), or Layer 3 (Numbers).',
      impact: 'Ensures every coding drill prompt highlights the exact chord on your keyboard.',
    })
  }

  // 2. Check bilateral home-row Shift
  const hasLeftShift = l0.keys.some((k) => k.hand === 'left' && k.row === 1 && isShiftKey(k))
  const hasRightShift = l0.keys.some((k) => k.hand === 'right' && k.row === 1 && isShiftKey(k))
  if (!hasLeftShift || !hasRightShift) {
    findings.push({
      id: 'missing-homerow-shift',
      title: 'Add Bilateral Home-Row Shift',
      problem: 'One or both halves lack a home-row Shift (`LSft` / `RSft`) on Layer 0 row 1.',
      fix: 'Bind `LSft` on a left home-row key and `RSft` on a right home-row key.',
      impact: 'Enables opposite-hand Shift chords without pinky strain.',
    })
  }

  // 3. Check thumb Escape
  const hasThumbEsc = l0.keys.some((k) => k.section === 'thumb' && k.tap === 'Escape')
  if (!hasThumbEsc) {
    findings.push({
      id: 'thumb-escape',
      title: 'Put `Esc` on a Thumb Key',
      problem: '`Escape` is not bound to any Layer 0 thumb key.',
      fix: 'Bind `Escape` (e.g. `LT(2, Esc)`) to a thumb key for instant Vim mode-switching.',
      impact: 'Eliminates top-corner pinky reaches when exiting Insert mode.',
    })
  }

  // 4. Check Layer 0 coding operators (-, _, =, +)
  const ops = ['-', '_', '=', '+']
  const missingOps = ops.filter((op) => !l0.keys.some((k) => k.tap === op || k.shiftTap === op))
  if (missingOps.length > 0) {
    findings.push({
      id: 'l0-coding-operators',
      title: 'Bind `- / _` and `= / +` on Layer 0',
      problem: `Operators (${missingOps.join(' ')}) require a layer hold on Layer 0.`,
      fix: 'Map `-`, `_`, `=`, `+` to your inner Corne v4 keys on Layer 0.',
      impact: 'Speeds up frequent coding operators like `=>`, `->`, `!==`, and `:=`.',
    })
  }

  if (findings.length === 0) {
    return [
      {
        id: 'preset-optimized',
        title: 'Keymap looks well-optimized for Vim & coding!',
        problem: 'All drill characters are mapped, bilateral home-row Shift is active, and thumb Esc + operators are on Layer 0.',
        fix: 'No changes needed — focus on building muscle memory in the drills.',
        impact: 'Zero-lag symbol chords and comfortable Vim mode-switching.',
      },
    ]
  }

  return findings
}
