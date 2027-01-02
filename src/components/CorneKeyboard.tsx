import {
  CharChord,
  CorneKeyDef,
  CorneLayerId,
  CornePreset,
  FingerZone,
} from '../data/corneKeymap'

interface CorneKeyboardProps {
  preset: CornePreset
  activeLayer: CorneLayerId
  onSelectLayer: (layer: CorneLayerId) => void
  targetChord: CharChord | null
  showFingerZones: boolean
  editMode?: boolean
  selectedKeyId?: string | null
  onSelectKey?: (key: CorneKeyDef) => void
  pressedFeedback?: { keyId: string; status: 'hit' | 'miss' } | null
}

const LAYER_IDS: CorneLayerId[] = [0, 1, 2, 3, 4, 5]

const LEFT_COL_STAGGER = [
  'translate-y-3',
  'translate-y-3',
  'translate-y-1',
  'translate-y-0',
  'translate-y-1',
  'translate-y-2',
]

const RIGHT_COL_STAGGER = [
  'translate-y-2',
  'translate-y-1',
  'translate-y-0',
  'translate-y-1',
  'translate-y-3',
  'translate-y-3',
]

const FINGER_BORDER: Record<FingerZone, string> = {
  pinky: 'border-b-2 border-b-rose-500/70',
  ring: 'border-b-2 border-b-amber-500/70',
  middle: 'border-b-2 border-b-emerald-500/70',
  index: 'border-b-2 border-b-sky-500/70',
  thumb: 'border-b-2 border-b-purple-500/70',
}

function formatKeyTap(key: CorneKeyDef): string {
  if (key.legend !== undefined) return key.legend
  if (key.tap === ' ') return 'Space'
  if (key.tap === '\n') return 'Enter'
  if (key.tap === '\t') return 'Tab'
  return key.tap.length === 1 ? key.tap.toUpperCase() : key.tap
}

interface KeyCapProps {
  keyDef: CorneKeyDef
  isTapTarget: boolean
  isHoldTarget: boolean
  showFingerZones: boolean
  isThumb?: boolean
  editMode?: boolean
  isSelected?: boolean
  onSelectKey?: (key: CorneKeyDef) => void
  pressedStatus?: 'hit' | 'miss' | null
}

function KeyCap({
  keyDef,
  isTapTarget,
  isHoldTarget,
  showFingerZones,
  isThumb = false,
  editMode = false,
  isSelected = false,
  onSelectKey,
  pressedStatus = null,
}: KeyCapProps) {
  const tapLabel = formatKeyTap(keyDef)
  const isTransparent = tapLabel === '▽'
  const isEmpty = tapLabel === ''

  let stateClass =
    'border-zinc-700/80 bg-zinc-900/90 text-zinc-200 hover:border-zinc-600'
  if (isTransparent) {
    stateClass = 'border-zinc-800/70 bg-zinc-950/50 text-zinc-600'
  } else if (isEmpty) {
    stateClass = 'border-zinc-800/40 bg-zinc-950/30 text-zinc-700'
  }
  if (editMode) {
    stateClass += ' cursor-pointer hover:border-violet-400/70'
  }
  if (isSelected) {
    stateClass =
      'cursor-pointer border-violet-300 bg-violet-500/25 text-violet-100 ring-2 ring-violet-400'
  } else if (pressedStatus === 'miss') {
    stateClass = 'border-rose-400 bg-rose-500/80 text-white scale-95'
  } else if (pressedStatus === 'hit') {
    stateClass = 'border-emerald-300 bg-emerald-400 text-zinc-950 ring-2 ring-emerald-300 scale-95'
  } else if (isHoldTarget) {
    stateClass =
      'border-amber-300 bg-amber-400 text-zinc-950 shadow-[0_0_12px_rgba(251,191,36,0.4)]'
  } else if (isTapTarget) {
    stateClass =
      'border-emerald-300 bg-emerald-400 text-zinc-950 shadow-[0_0_14px_rgba(52,211,153,0.45)]'
  }

  return (
    <div
      onClick={editMode && onSelectKey ? () => onSelectKey(keyDef) : undefined}
      className={`relative flex select-none flex-col items-center justify-center rounded-lg border transition-all ${
        isThumb ? 'h-12 w-13 sm:h-13 sm:w-14' : 'h-11 w-11 sm:h-12 sm:w-12'
      } ${stateClass} ${showFingerZones && !isTapTarget && !isHoldTarget && !isSelected ? FINGER_BORDER[keyDef.finger] : ''}`}
      title={`${keyDef.id} (${keyDef.finger})`}
    >
      {keyDef.shiftLegend && (
        <span
          className={`absolute top-0.5 right-1 font-mono text-[9px] leading-none ${
            isTapTarget || isHoldTarget ? 'text-zinc-900/80' : 'text-zinc-500'
          }`}
        >
          {keyDef.shiftLegend}
        </span>
      )}
      {isHoldTarget && (
        <span className="absolute -top-1.5 rounded bg-zinc-950 px-1 font-mono text-[8px] font-bold text-amber-300">
          HOLD
        </span>
      )}
      <span className="font-mono text-xs font-semibold leading-tight">
        {tapLabel}
      </span>
      {keyDef.hold && (
        <span
          className={`mt-0.5 font-mono text-[9px] leading-none ${
            isTapTarget || isHoldTarget ? 'font-semibold text-zinc-900/80' : 'text-zinc-500'
          }`}
        >
          {keyDef.hold}
        </span>
      )}
    </div>
  )
}

export function CorneKeyboard({
  preset,
  activeLayer,
  onSelectLayer,
  targetChord,
  showFingerZones,
  editMode = false,
  selectedKeyId = null,
  onSelectKey,
  pressedFeedback = null,
}: CorneKeyboardProps) {
  const layer = preset.layers[activeLayer]
  const tapKeyId = editMode ? undefined : targetChord?.tapKeyId
  const holdKeyIds = new Set(editMode ? [] : (targetChord?.holdKeyIds ?? []))

  const getKey = (id: string) => layer.keys.find((k) => k.id === id)!

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {LAYER_IDS.map((id) => {
            const l = preset.layers[id]
            const active = id === activeLayer
            return (
              <button
                key={id}
                onClick={() => onSelectLayer(id)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs transition ${
                  active
                    ? 'bg-emerald-400 font-semibold text-zinc-950'
                    : 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {l.shortName}
              </button>
            )
          })}
        </div>
        <div className="font-mono text-[11px] text-zinc-400">
          Trigger: <span className="text-zinc-200">{layer.trigger}</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="mx-auto flex min-w-[720px] max-w-4xl items-start justify-between gap-6 px-2">
          {/* Left Half */}
          <div className="flex flex-col items-end gap-3">
            <div className="flex items-start gap-1.5">
              {[0, 1, 2, 3, 4, 5].map((col) => (
                <div
                  key={`l-col-${col}`}
                  className={`flex flex-col gap-1.5 ${LEFT_COL_STAGGER[col]}`}
                >
                  {[0, 1, 2].map((row) => {
                    const k = getKey(`L_R${row}_C${col}`)
                    return (
                      <KeyCap
                        key={k.id}
                        keyDef={k}
                        isTapTarget={tapKeyId === k.id}
                        isHoldTarget={holdKeyIds.has(k.id)}
                        showFingerZones={showFingerZones}
                        editMode={editMode}
                        isSelected={selectedKeyId === k.id}
                        onSelectKey={onSelectKey}
                        pressedStatus={pressedFeedback?.keyId === k.id ? pressedFeedback.status : null}
                      />
                    )
                  })}
                </div>
              ))}
              {/* Left Inner Column (2 keys) */}
              <div className="flex translate-y-3 flex-col gap-1.5">
                {[0, 1].map((row) => {
                  const k = getKey(`L_INNER_${row}`)
                  return (
                    <KeyCap
                      key={k.id}
                      keyDef={k}
                      isTapTarget={tapKeyId === k.id}
                      isHoldTarget={holdKeyIds.has(k.id)}
                      showFingerZones={showFingerZones}
                      editMode={editMode}
                      isSelected={selectedKeyId === k.id}
                      onSelectKey={onSelectKey}
                      pressedStatus={pressedFeedback?.keyId === k.id ? pressedFeedback.status : null}
                    />
                  )
                })}
              </div>
            </div>

            {/* Left Thumb Cluster */}
            <div className="mt-2 flex items-center gap-1.5 pr-6">
              {[0, 1, 2].map((col) => {
                const k = getKey(`L_THUMB_${col}`)
                const tilt = col === 2 ? 'rotate-12 translate-y-1' : col === 1 ? 'rotate-6' : ''
                return (
                  <div key={k.id} className={tilt}>
                    <KeyCap
                      keyDef={k}
                      isTapTarget={tapKeyId === k.id}
                      isHoldTarget={holdKeyIds.has(k.id)}
                      showFingerZones={showFingerZones}
                      isThumb
                      editMode={editMode}
                      isSelected={selectedKeyId === k.id}
                      onSelectKey={onSelectKey}
                      pressedStatus={pressedFeedback?.keyId === k.id ? pressedFeedback.status : null}
                    />
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right Half */}
          <div className="flex flex-col items-start gap-3">
            <div className="flex items-start gap-1.5">
              {/* Right Inner Column (2 keys) */}
              <div className="flex translate-y-3 flex-col gap-1.5">
                {[0, 1].map((row) => {
                  const k = getKey(`R_INNER_${row}`)
                  return (
                    <KeyCap
                      key={k.id}
                      keyDef={k}
                      isTapTarget={tapKeyId === k.id}
                      isHoldTarget={holdKeyIds.has(k.id)}
                      showFingerZones={showFingerZones}
                      editMode={editMode}
                      isSelected={selectedKeyId === k.id}
                      onSelectKey={onSelectKey}
                      pressedStatus={pressedFeedback?.keyId === k.id ? pressedFeedback.status : null}
                    />
                  )
                })}
              </div>
              {[0, 1, 2, 3, 4, 5].map((col) => (
                <div
                  key={`r-col-${col}`}
                  className={`flex flex-col gap-1.5 ${RIGHT_COL_STAGGER[col]}`}
                >
                  {[0, 1, 2].map((row) => {
                    const k = getKey(`R_R${row}_C${col}`)
                    return (
                      <KeyCap
                        key={k.id}
                        keyDef={k}
                        isTapTarget={tapKeyId === k.id}
                        isHoldTarget={holdKeyIds.has(k.id)}
                        showFingerZones={showFingerZones}
                        editMode={editMode}
                        isSelected={selectedKeyId === k.id}
                        onSelectKey={onSelectKey}
                        pressedStatus={pressedFeedback?.keyId === k.id ? pressedFeedback.status : null}
                      />
                    )
                  })}
                </div>
              ))}
            </div>

            {/* Right Thumb Cluster */}
            <div className="mt-2 flex items-center gap-1.5 pl-6">
              {[0, 1, 2].map((col) => {
                const k = getKey(`R_THUMB_${col}`)
                const tilt = col === 0 ? '-rotate-12 translate-y-1' : col === 1 ? '-rotate-6' : ''
                return (
                  <div key={k.id} className={tilt}>
                    <KeyCap
                      keyDef={k}
                      isTapTarget={tapKeyId === k.id}
                      isHoldTarget={holdKeyIds.has(k.id)}
                      showFingerZones={showFingerZones}
                      isThumb
                      editMode={editMode}
                      isSelected={selectedKeyId === k.id}
                      onSelectKey={onSelectKey}
                      pressedStatus={pressedFeedback?.keyId === k.id ? pressedFeedback.status : null}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {showFingerZones && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-4 border-t border-zinc-800/80 pt-2.5 text-[11px] text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-500" /> Pinky
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> Ring
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Middle
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-sky-500" /> Index
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-purple-500" /> Thumb
          </span>
        </div>
      )}
    </div>
  )
}
