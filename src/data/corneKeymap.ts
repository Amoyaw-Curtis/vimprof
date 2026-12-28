export type CornePresetId = 'current' | 'recommended'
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
  id: CornePresetId
  name: string
  description: string
  layers: Record<CorneLayerId, CorneLayerDef>
}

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
      [T('Vol+'), T('{'), T('&'), T('*'), T('('), T('}')],
      [T('Vol-'), T(':'), T('$'), T('%'), T('^'), T('+')],
      [T('LGui'), T('_'), T('!'), T('@'), T('#'), T('|')],
    ],
    inner: [TRNS, TRNS],
    thumbs: [EMPTY, T('#'), T('`')],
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
    'Adds ) on L2 thumb, replaces TD(0) with LT(2, Esc) for zero-lag symbols & Vim Esc, and unifies macOS ⌘X/⌘C/⌘V.',
  layers: {
    0: patchLayerKeys(LAYER_0_CURRENT, {
      L_THUMB_0: { tap: 'Escape', hold: 'L2', legend: 'Esc' },
    }),
    1: patchLayerKeys(LAYER_1_CURRENT, {
      R_R0_C2: { tap: '⌘X', legend: '⌘X' },
      R_R0_C3: { tap: '⌘C', legend: '⌘C' },
      R_R0_C4: { tap: '⌘V', legend: '⌘V' },
    }),
    2: patchLayerKeys(
      LAYER_2_CURRENT,
      {
        L_THUMB_1: { tap: ')', legend: ')' },
      },
      'Hold L-Thumb Esc (LT 2)',
    ),
    3: LAYER_3_CURRENT,
    4: LAYER_4_CURRENT,
    5: LAYER_5_CURRENT,
  },
}

export const CORNE_PRESETS: Record<CornePresetId, CornePreset> = {
  current: CURRENT_CORNE_PRESET,
  recommended: RECOMMENDED_CORNE_PRESET,
}

export const CORNE_IMPROVEMENTS: CorneImprovement[] = [
  {
    id: 'add-rparen-l2',
    title: 'Add `)` to Layer 2 Left Thumb',
    problem:
      'Your Layer 2 has `(` on `P`, `{` on `W`, `}` on `B`, but `)` is missing — forcing `LT(3) + Shift + 0`.',
    fix: 'Bind `)` to `L_THUMB_1` on Layer 2 (directly mirroring `0` on Layer 3).',
    impact: 'Makes `()`, `() => {}`, and function calls effortless without layer-chording Shift.',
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

function keyLabel(key: CorneKeyDef): string {
  return key.legend ?? key.tap
}

export function findCharChord(char: string, preset: CornePreset): CharChord | null {
  const l0 = preset.layers[0]
  const l2 = preset.layers[2]
  const l3 = preset.layers[3]

  // 1. Layer 0 direct tap
  const l0Direct = l0.keys.find((k) => k.tap === char)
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
    const shiftKeyId = l0Shift.hand === 'left' ? 'R_R1_C1' : 'L_R1_C4'
    const shiftLabel = l0Shift.hand === 'left' ? 'N (RSft)' : 'T (LSft)'
    return {
      char,
      layer: 0,
      tapKeyId: l0Shift.id,
      holdKeyIds: [shiftKeyId],
      instruction: `Hold ${shiftLabel} + Tap ${keyLabel(l0Shift)}`,
    }
  }

  // 3. Layer 3 direct tap (numbers & unshifted brackets/operators)
  const l3Direct = l3.keys.find((k) => k.tap === char)
  if (l3Direct) {
    return {
      char,
      layer: 3,
      tapKeyId: l3Direct.id,
      holdKeyIds: ['R_THUMB_1'],
      instruction: `Hold R-Thumb Bksp (L3) + Tap ${keyLabel(l3Direct)}`,
    }
  }

  // 4. Layer 2 direct tap (coding symbols)
  const l2Direct = l2.keys.find((k) => k.tap === char)
  if (l2Direct) {
    const l2Trigger = preset.id === 'recommended' ? 'L-Thumb Esc (L2)' : 'L-Thumb TD(0) (L2)'
    return {
      char,
      layer: 2,
      tapKeyId: l2Direct.id,
      holdKeyIds: ['L_THUMB_0'],
      instruction: `Hold ${l2Trigger} + Tap ${keyLabel(l2Direct)}`,
    }
  }

  // 5. Fallback for ')' on current preset (Layer 3 + Shift + 0)
  if (char === ')') {
    return {
      char,
      layer: 3,
      tapKeyId: 'L_THUMB_1',
      holdKeyIds: ['R_THUMB_1', 'L_R1_C4'],
      instruction: 'Hold R-Thumb Bksp (L3) + T (LSft) + Tap 0  [Tip: add ) to L2 thumb!]',
    }
  }

  return null
}
