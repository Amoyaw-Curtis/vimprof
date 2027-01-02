import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Flame,
  Keyboard,
  Lightbulb,
  Pencil,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Target,
} from 'lucide-react'
import { CORNE_DRILLS } from '../data/corneDrills'
import {
  analyzeCornePreset,
  clonePreset,
  CORNE_PRESETS,
  CorneKeyDef,
  CorneLayerId,
  CornePreset,
  findCharChord,
} from '../data/corneKeymap'
import {
  exportCornePresetJson,
  loadActiveCornePresetId,
  loadCustomCornePresets,
  saveActiveCornePresetId,
  saveCustomCornePresets,
  updatePresetKey,
} from '../utils/corneConfig'
import {
  applyBackspace,
  applyKeystroke,
  hasUncorrectedMistake,
  isPromptComplete,
} from '../utils/corneTyping'
import { CorneConfigModal } from './CorneConfigModal'
import { CorneKeyboard } from './CorneKeyboard'

const CORNE_STORAGE_KEY = 'vimprof_corne_progress_v1'

interface CorneStats {
  bestWpm: number
  completedPrompts: number
  misses: Record<string, number>
  backspaceMode?: boolean
}

function loadCorneStats(): CorneStats {
  try {
    const raw = localStorage.getItem(CORNE_STORAGE_KEY)
    if (!raw) return { bestWpm: 0, completedPrompts: 0, misses: {}, backspaceMode: false }
    const parsed = JSON.parse(raw) as Partial<CorneStats>
    return {
      bestWpm: parsed.bestWpm ?? 0,
      completedPrompts: parsed.completedPrompts ?? 0,
      misses: parsed.misses ?? {},
      backspaceMode: parsed.backspaceMode ?? false,
    }
  } catch {
    return { bestWpm: 0, completedPrompts: 0, misses: {}, backspaceMode: false }
  }
}

export function CornePlaygroundView() {
  const [customPresets, setCustomPresets] = useState<CornePreset[]>(() => loadCustomCornePresets())
  const [presetId, setPresetId] = useState<string>(() => loadActiveCornePresetId())
  const [drillId, setDrillId] = useState<string>(CORNE_DRILLS[0].id)
  const [promptIndex, setPromptIndex] = useState(0)
  const [customWeakPrompt, setCustomWeakPrompt] = useState<string | null>(null)
  const [typedChars, setTypedChars] = useState('')
  const [hadErrorAtCursor, setHadErrorAtCursor] = useState(false)
  const [totalTyped, setTotalTyped] = useState(0)
  const [correctTyped, setCorrectTyped] = useState(0)
  const [streak, setStreak] = useState(0)
  const [startTime, setStartTime] = useState<number | null>(null)
  const [nowMs, setNowMs] = useState<number>(Date.now())
  const [isFocused, setIsFocused] = useState(false)
  const [activeLayer, setActiveLayer] = useState<CorneLayerId>(0)
  const [autoSwitchLayer, setAutoSwitchLayer] = useState(true)
  const [showFingerZones, setShowFingerZones] = useState(true)
  const [showAdvisor, setShowAdvisor] = useState(false)
  const [showConfigModal, setShowConfigModal] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null)
  const [pressedFeedback, setPressedFeedback] = useState<{ keyId: string; status: 'hit' | 'miss' } | null>(null)
  const feedbackTimerRef = useRef<number | null>(null)
  const [stats, setStats] = useState<CorneStats>(() => loadCorneStats())
  const backspaceMode = stats.backspaceMode ?? false

  const captureRef = useRef<HTMLDivElement>(null)
  const builtInPresets = useMemo(() => Object.values(CORNE_PRESETS), [])
  const allPresets = useMemo(
    () => [...builtInPresets, ...customPresets],
    [builtInPresets, customPresets],
  )
  const preset = allPresets.find((p) => p.id === presetId) ?? CORNE_PRESETS.current
  const selectedKey: CorneKeyDef | null = useMemo(() => {
    if (!editMode || !selectedKeyId) return null
    return preset.layers[activeLayer].keys.find((k) => k.id === selectedKeyId) ?? null
  }, [editMode, selectedKeyId, preset, activeLayer])

  const selectActivePreset = (id: string, enterEdit = false) => {
    setPresetId(id)
    saveActiveCornePresetId(id)
    setEditMode(enterEdit)
    if (!enterEdit) setSelectedKeyId(null)
  }

  const updateCustomPresetsList = (next: CornePreset[]) => {
    setCustomPresets(next)
    saveCustomCornePresets(next)
  }

  const handleCreateCustomPreset = (name: string, templateId: string) => {
    const template = allPresets.find((p) => p.id === templateId) ?? CORNE_PRESETS.current
    const created = clonePreset(template, {
      id: `custom-${Date.now().toString(36)}`,
      name,
      description: `Custom keymap based on ${template.name}.`,
    })
    updateCustomPresetsList([...customPresets, created])
    selectActivePreset(created.id, true)
    setShowConfigModal(false)
  }

  const handleImportCustomPreset = (imported: CornePreset) => {
    updateCustomPresetsList([...customPresets, imported])
    selectActivePreset(imported.id, false)
  }

  const handleDeleteCustomPreset = (id: string) => {
    const next = customPresets.filter((p) => p.id !== id)
    updateCustomPresetsList(next)
    if (preset.id === id) {
      selectActivePreset('current', false)
    }
  }

  const handlePatchSelectedKey = (
    patch: Partial<Pick<CorneKeyDef, 'tap' | 'shiftTap' | 'hold' | 'legend' | 'shiftLegend'>>,
  ) => {
    if (!preset.isCustom || !selectedKeyId) return
    const updated = updatePresetKey(preset, activeLayer, selectedKeyId, patch)
    updateCustomPresetsList(customPresets.map((p) => (p.id === preset.id ? updated : p)))
  }
  const currentDrill = CORNE_DRILLS.find((d) => d.id === drillId) ?? CORNE_DRILLS[0]
  const promptText = customWeakPrompt ?? currentDrill.prompts[promptIndex] ?? currentDrill.prompts[0]
  const cursor = typedChars.length
  const hasMistake = hasUncorrectedMistake(typedChars, promptText)
  const isComplete = isPromptComplete(typedChars, promptText)
  const targetChar = cursor >= promptText.length ? '' : promptText[cursor]

  const targetChord = useMemo(() => {
    if (backspaceMode && hasMistake) {
      return findCharChord('Backspace', preset)
    }
    if (!targetChar) return null
    return findCharChord(targetChar, preset)
  }, [backspaceMode, hasMistake, targetChar, preset])

  const prevAutoSwitchKeyRef = useRef<string>('')
  const autoSwitchKey = `${autoSwitchLayer}|${promptText}|${cursor}|${backspaceMode && hasMistake}`

  useEffect(() => {
    if (prevAutoSwitchKeyRef.current === autoSwitchKey) return
    prevAutoSwitchKeyRef.current = autoSwitchKey
    if (autoSwitchLayer && targetChord) {
      setActiveLayer(targetChord.layer)
    }
  }, [autoSwitchKey, autoSwitchLayer, targetChord])

  useEffect(() => {
    if (!startTime || isComplete) return
    const id = window.setInterval(() => setNowMs(Date.now()), 200)
    return () => window.clearInterval(id)
  }, [startTime, isComplete])

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current)
      }
    }
  }, [])

  const triggerPressedFeedback = (charKey: string, status: 'hit' | 'miss') => {
    const chord = findCharChord(charKey, preset)
    if (!chord) return
    setPressedFeedback({ keyId: chord.tapKeyId, status })
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current)
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setPressedFeedback(null)
    }, 220)
  }

  const persistStats = (next: CorneStats) => {
    setStats(next)
    try {
      localStorage.setItem(CORNE_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage quota errors
    }
  }

  const resetPromptState = () => {
    setTypedChars('')
    setHadErrorAtCursor(false)
    setTotalTyped(0)
    setCorrectTyped(0)
    setStreak(0)
    setStartTime(null)
  }

  const selectDrill = (id: string) => {
    setCustomWeakPrompt(null)
    setDrillId(id)
    setPromptIndex(0)
    resetPromptState()
    captureRef.current?.focus()
  }

  const nextPrompt = () => {
    if (customWeakPrompt) {
      setCustomWeakPrompt(null)
    } else {
      setPromptIndex((i) => (i + 1) % currentDrill.prompts.length)
    }
    resetPromptState()
    captureRef.current?.focus()
  }

  const startWeakKeysDrill = () => {
    const topMisses = Object.entries(stats.misses)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([ch]) => ch)
    if (topMisses.length === 0) return
    const generated = Array.from({ length: 4 }, () => topMisses.join('')).join(' ')
    setCustomWeakPrompt(generated)
    resetPromptState()
    captureRef.current?.focus()
  }

  const elapsedMinutes = startTime ? Math.max((nowMs - startTime) / 60000, 1 / 60) : 0
  const wpm = startTime && correctTyped > 0 ? Math.round(correctTyped / 5 / elapsedMinutes) : 0
  const accuracy = totalTyped > 0 ? Math.round((correctTyped / totalTyped) * 100) : 100

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === 'Shift' || e.key === 'CapsLock' || e.key === 'Escape') return
    if (e.key === ' ' || e.key === 'Tab') {
      e.preventDefault()
    }
    if (isComplete) {
      if (e.key === 'Enter') {
        e.preventDefault()
        nextPrompt()
      }
      return
    }

    if (e.key === 'Backspace') {
      e.preventDefault()
      if (backspaceMode) {
        triggerPressedFeedback('Backspace', 'hit')
        setTypedChars((prev) => applyBackspace(prev))
        setHadErrorAtCursor(false)
      }
      return
    }

    const pressed = e.key === 'Enter' ? '\n' : e.key === 'Tab' ? '\t' : e.key
    if (pressed.length !== 1) return

    const result = applyKeystroke(
      typedChars,
      promptText,
      pressed,
      backspaceMode ? 'backspace' : 'strict',
    )
    if (!result.expectedChar) return

    const now = Date.now()
    if (!startTime) {
      setStartTime(now)
      setNowMs(now)
    }

    setTotalTyped((t) => t + 1)

    if (result.isCorrect) {
      triggerPressedFeedback(pressed, 'hit')
      const nextCorrect = correctTyped + 1
      setCorrectTyped(nextCorrect)
      setTypedChars(result.nextTyped)
      setHadErrorAtCursor(false)
      setStreak((s) => s + 1)

      if (isPromptComplete(result.nextTyped, promptText)) {
        const mins = Math.max((now - (startTime ?? now)) / 60000, 1 / 60)
        const finalWpm = Math.round(nextCorrect / 5 / mins)
        persistStats({
          ...stats,
          bestWpm: Math.max(stats.bestWpm, finalWpm),
          completedPrompts: stats.completedPrompts + 1,
        })
      }
    } else {
      triggerPressedFeedback(pressed, 'miss')
      if (result.advanced) {
        setTypedChars(result.nextTyped)
      } else {
        setHadErrorAtCursor(true)
      }
      setStreak(0)
      const nextMisses = {
        ...stats.misses,
        [result.expectedChar]: (stats.misses[result.expectedChar] ?? 0) + 1,
      }
      persistStats({ ...stats, misses: nextMisses })
    }
  }

  const topWeakKeys = Object.entries(stats.misses)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
        <div>
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-emerald-400" />
            <h1 className="text-base font-semibold text-zinc-100">
              Corne v4 · Colemak-DH Programming Playground
            </h1>
          </div>
          <p className="mt-0.5 text-xs text-zinc-400">
            {customWeakPrompt ? 'Custom Weak Keys Drill' : currentDrill.focus}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap rounded-lg border border-zinc-800 bg-zinc-950 p-0.5">
            {allPresets.map((p) => (
              <button
                key={p.id}
                onClick={() => selectActivePreset(p.id, false)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  preset.id === p.id
                    ? 'bg-emerald-400 font-semibold text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowConfigModal(true)}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300 hover:border-zinc-700"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Custom Configs
          </button>

          {preset.isCustom && (
            <button
              onClick={() => {
                setEditMode((v) => !v)
                setSelectedKeyId(null)
              }}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                editMode
                  ? 'border-violet-400 bg-violet-400 text-zinc-950'
                  : 'border-violet-500/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
              {editMode ? 'Editing Keys' : 'Edit Keys'}
            </button>
          )}

          <button
            onClick={() => {
              persistStats({ ...stats, backspaceMode: !backspaceMode })
              resetPromptState()
              captureRef.current?.focus()
            }}
            className={`rounded-lg border px-2.5 py-1 text-xs transition ${
              backspaceMode
                ? 'border-amber-400 bg-amber-400 font-medium text-zinc-950'
                : 'border-zinc-800 bg-zinc-900 text-zinc-400'
            }`}
            title="Record mistyped characters like a normal editor so you must press Backspace to fix them"
          >
            Backspace Mode
          </button>

          <button
            onClick={() => setAutoSwitchLayer((v) => !v)}
            className={`rounded-lg border px-2.5 py-1 text-xs transition ${
              autoSwitchLayer
                ? 'border-emerald-400 bg-emerald-400 font-medium text-zinc-950'
                : 'border-zinc-800 bg-zinc-900 text-zinc-400'
            }`}
          >
            Auto-Layer
          </button>

          <button
            onClick={() => setShowFingerZones((v) => !v)}
            className={`rounded-lg border px-2.5 py-1 text-xs transition ${
              showFingerZones
                ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                : 'border-zinc-800 bg-zinc-900 text-zinc-400'
            }`}
          >
            Finger Zones
          </button>

          <button
            onClick={() => setShowAdvisor((v) => !v)}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition ${
              showAdvisor
                ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Keymap Advisor
          </button>
        </div>
      </div>

      {/* Stage Selector */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CORNE_DRILLS.map((drill) => {
          const active = !customWeakPrompt && drill.id === drillId
          return (
            <button
              key={drill.id}
              onClick={() => selectDrill(drill.id)}
              className={`rounded-lg border px-3 py-1.5 text-left text-xs transition ${
                active
                  ? 'border-emerald-400 bg-zinc-800 text-white ring-1 ring-emerald-400/50'
                  : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              <span className="font-medium">{drill.title}</span>
            </button>
          )
        })}

        {topWeakKeys.length > 0 && (
          <button
            onClick={startWeakKeysDrill}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              customWeakPrompt
                ? 'border-rose-500/50 bg-rose-500/20 text-rose-200'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            Practice Weak Keys
          </button>
        )}
      </div>

      {/* Live Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-2.5">
          <div className="text-[11px] text-zinc-400">Live WPM</div>
          <div className="font-mono text-xl font-bold text-emerald-400">{wpm}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-2.5">
          <div className="text-[11px] text-zinc-400">Accuracy</div>
          <div className="font-mono text-xl font-bold text-sky-400">{accuracy}%</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-2.5">
          <div className="text-[11px] text-zinc-400">Streak</div>
          <div className="flex items-center gap-1.5 font-mono text-xl font-bold text-amber-400">
            <Flame className="h-4 w-4" />
            {streak}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-2.5">
          <div className="text-[11px] text-zinc-400">Best WPM</div>
          <div className="font-mono text-xl font-bold text-zinc-100">{stats.bestWpm}</div>
        </div>
      </div>

      {/* Typing Prompt Capture Area */}
      <div
        ref={captureRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onClick={() => captureRef.current?.focus()}
        className={`cursor-text rounded-xl border p-5 outline-none transition ${
          isFocused
            ? 'border-emerald-500/60 bg-zinc-900/90 ring-1 ring-emerald-500/30'
            : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
        }`}
      >
        <div className="mb-3 flex items-center justify-between text-xs">
          <span
            className={`font-mono ${
              isFocused ? 'text-emerald-400' : 'text-zinc-500'
            }`}
          >
            {isFocused
              ? '● Ready — type on your Corne v4'
              : '○ Click here to focus and start typing'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                resetPromptState()
                captureRef.current?.focus()
              }}
              className="flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 text-zinc-400 hover:text-zinc-200"
            >
              <RotateCcw className="h-3 w-3" />
              Restart
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                nextPrompt()
              }}
              className="flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 text-zinc-300 hover:border-zinc-700"
            >
              Next
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>

        <div className="font-mono text-lg leading-relaxed tracking-wide break-all sm:text-xl">
          {promptText.split('').map((ch, idx) => {
            const displayChar = ch === ' ' ? '␣' : ch
            if (idx < cursor) {
              const typedCh = typedChars[idx]
              if (typedCh === ch) {
                return (
                  <span key={idx} className="text-emerald-300">
                    {ch}
                  </span>
                )
              }
              return (
                <span
                  key={idx}
                  className="rounded bg-rose-500/30 px-0.5 text-rose-200 underline decoration-rose-400"
                >
                  {typedCh === ' ' ? '␣' : typedCh}
                </span>
              )
            }
            if (idx === cursor) {
              return (
                <span
                  key={idx}
                  className={`rounded px-0.5 ${
                    hadErrorAtCursor
                      ? 'bg-rose-500 font-bold text-white'
                      : 'bg-emerald-400 font-bold text-zinc-950'
                  }`}
                >
                  {displayChar}
                </span>
              )
            }
            return (
              <span key={idx} className="text-zinc-500">
                {ch}
              </span>
            )
          })}
        </div>

        {backspaceMode && cursor === promptText.length && hasMistake && (
          <div className="mt-4 flex items-center justify-between rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
            <span className="font-medium">
              Uncorrected mistake(s) — press Backspace to fix before completing.
            </span>
          </div>
        )}

        {isComplete && (
          <div className="mt-4 flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Prompt complete! {wpm} WPM · {accuracy}% accuracy
            </span>
            <span className="font-mono text-emerald-300">Press Enter for next →</span>
          </div>
        )}
      </div>

      {/* Live Chord Guide */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400">Next Chord:</span>
          {targetChord ? (
            <>
              <kbd className="rounded-md bg-emerald-400 px-2 py-0.5 font-mono text-sm font-bold text-zinc-950">
                {backspaceMode && hasMistake
                  ? 'Bksp'
                  : targetChar === ' '
                    ? 'Space'
                    : targetChar}
              </kbd>
              <span className="font-mono text-xs text-zinc-200">
                {targetChord.instruction}
              </span>
            </>
          ) : (
            <span className="font-mono text-xs text-zinc-500">Prompt finished</span>
          )}
        </div>

        {(topWeakKeys.length > 0 || stats.bestWpm > 0 || stats.completedPrompts > 0) && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {topWeakKeys.length > 0 && (
              <>
                <span className="text-zinc-500">Weak keys:</span>
                {topWeakKeys.map(([ch, count]) => (
                  <span
                    key={ch}
                    className="rounded bg-rose-500/15 px-1.5 py-0.5 font-mono text-[11px] text-rose-300"
                  >
                    {ch === ' ' ? '␣' : ch} ({count})
                  </span>
                ))}
              </>
            )}
            <button
              type="button"
              onClick={() => {
                persistStats({
                  bestWpm: 0,
                  completedPrompts: 0,
                  misses: {},
                  backspaceMode: stats.backspaceMode,
                })
                setCustomWeakPrompt(null)
              }}
              className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
            >
              Reset Stats
            </button>
          </div>
        )}
      </div>

      {/* Key Editor Panel (when editing a custom config) */}
      {editMode && preset.isCustom && (
        <div className="rounded-xl border border-violet-500/40 bg-zinc-900/80 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs">
              <span className="font-semibold text-violet-200">
                {selectedKey
                  ? `Editing ${selectedKey.id} (${selectedKey.finger} · L${activeLayer})`
                  : `Key Editor (L${activeLayer}) — click any key on the keyboard below`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const blob = new Blob([exportCornePresetJson(preset)], { type: 'application/json' })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = `${preset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'corne'}.corne.json`
                  a.click()
                  URL.revokeObjectURL(url)
                }}
                className="flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
              >
                <Download className="h-3 w-3" />
                Export JSON
              </button>
              <button
                onClick={() => {
                  setEditMode(false)
                  setSelectedKeyId(null)
                }}
                className="rounded-md bg-violet-400 px-2.5 py-1 text-xs font-semibold text-zinc-950 hover:bg-violet-300"
              >
                Done Editing
              </button>
            </div>
          </div>

          {selectedKey && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <label className="block text-[11px] text-zinc-400">
                  Tap Value
                  <input
                    type="text"
                    value={selectedKey.tap}
                    onChange={(e) =>
                      handlePatchSelectedKey({
                        tap: e.target.value,
                        legend: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1 font-mono text-xs text-zinc-100 focus:border-violet-400 focus:outline-none"
                  />
                </label>
                <label className="block text-[11px] text-zinc-400">
                  Shift Tap
                  <input
                    type="text"
                    value={selectedKey.shiftTap ?? ''}
                    onChange={(e) =>
                      handlePatchSelectedKey({
                        shiftTap: e.target.value || undefined,
                        shiftLegend: e.target.value || undefined,
                      })
                    }
                    placeholder="Optional"
                    className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1 font-mono text-xs text-zinc-100 focus:border-violet-400 focus:outline-none"
                  />
                </label>
                <label className="block text-[11px] text-zinc-400">
                  Hold / Layer
                  <input
                    type="text"
                    value={selectedKey.hold ?? ''}
                    onChange={(e) =>
                      handlePatchSelectedKey({
                        hold: e.target.value || undefined,
                      })
                    }
                    placeholder="e.g. LSft, L1"
                    className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1 font-mono text-xs text-zinc-100 focus:border-violet-400 focus:outline-none"
                  />
                </label>
                <label className="block text-[11px] text-zinc-400">
                  Legend
                  <input
                    type="text"
                    value={selectedKey.legend ?? ''}
                    onChange={(e) =>
                      handlePatchSelectedKey({
                        legend: e.target.value || undefined,
                      })
                    }
                    placeholder="Display label"
                    className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1 font-mono text-xs text-zinc-100 focus:border-violet-400 focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-zinc-500">Quick Tap:</span>
                {[
                  { label: 'Space', tap: ' ', legend: 'Space' },
                  { label: 'Enter', tap: '\n', legend: 'Enter' },
                  { label: 'Tab', tap: '\t', legend: 'Tab' },
                  { label: 'Bksp', tap: 'Backspace', legend: 'Bksp' },
                  { label: 'Esc', tap: 'Escape', legend: 'Esc' },
                  { label: '▽', tap: '▽', legend: '▽' },
                  { label: 'Clear', tap: '', legend: '' },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handlePatchSelectedKey({ tap: item.tap, legend: item.legend })}
                    className="rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 font-mono text-zinc-300 hover:bg-zinc-700"
                  >
                    {item.label}
                  </button>
                ))}
                <span className="ml-2 text-zinc-500">Quick Hold:</span>
                {['LSft', 'RSft', 'LCtl', 'LAlt', 'LGui', 'L1', 'L2', 'L3', 'L4', 'L5'].map((h) => (
                  <button
                    key={h}
                    onClick={() => handlePatchSelectedKey({ hold: h })}
                    className="rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 font-mono text-zinc-300 hover:bg-zinc-700"
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Visual Corne v4 Keyboard */}
      <CorneKeyboard
        preset={preset}
        activeLayer={activeLayer}
        onSelectLayer={setActiveLayer}
        targetChord={targetChord}
        showFingerZones={showFingerZones}
        editMode={editMode && Boolean(preset.isCustom)}
        selectedKeyId={selectedKeyId}
        onSelectKey={(k) => setSelectedKeyId(k.id)}
        pressedFeedback={pressedFeedback}
      />

      {showConfigModal && (
        <CorneConfigModal
          builtInPresets={builtInPresets}
          customPresets={customPresets}
          activePresetId={preset.id}
          onClose={() => setShowConfigModal(false)}
          onSelectPreset={selectActivePreset}
          onCreatePreset={handleCreateCustomPreset}
          onImportPreset={handleImportCustomPreset}
          onDeletePreset={handleDeleteCustomPreset}
        />
      )}

      {/* Collapsible Keymap Advisor */}
      {showAdvisor && (
        <div className="rounded-xl border border-amber-500/30 bg-zinc-900/70 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-zinc-100">
                Keymap Advisor ({preset.name})
              </h2>
            </div>
            {preset.id !== 'recommended' && (
              <button
                onClick={() => selectActivePreset('recommended', false)}
                className="rounded-lg bg-amber-400 px-3 py-1 text-xs font-semibold text-zinc-950 transition hover:bg-amber-300"
              >
                Preview Suggested Coding v4
              </button>
            )}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {analyzeCornePreset(preset, CORNE_DRILLS).map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3 text-xs"
              >
                <div className="font-semibold text-zinc-100">{item.title}</div>
                <p className="mt-1 text-zinc-400">
                  <span className="text-rose-400">Issue:</span> {item.problem}
                </p>
                <p className="mt-1 text-zinc-300">
                  <span className="text-emerald-400">Fix:</span> {item.fix}
                </p>
                <p className="mt-1 text-zinc-500">{item.impact}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
