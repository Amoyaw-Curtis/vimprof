import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { CONTEXT_META, TIER_META, VimLab } from '../types/vim'
import { countVimKeystrokes, isLabComplete } from '../utils/vimHelpers'
import { VimEditor } from './VimEditor'

interface LabViewProps {
  lab: VimLab
  labIndex: number
  totalLabs: number
  bestKeystrokes?: number
  onComplete: (labId: string, keystrokes: number) => void
  onPrevLab?: () => void
  onNextLab?: () => void
}

export function LabView({
  lab,
  labIndex,
  totalLabs,
  bestKeystrokes,
  onComplete,
  onPrevLab,
  onNextLab,
}: LabViewProps) {
  const [keystrokes, setKeystrokes] = useState(0)
  const keystrokesRef = useRef(0)
  const [allKeys, setAllKeys] = useState<string[]>([])
  const [recentKeys, setRecentKeys] = useState<string[]>([])
  const [resetCounter, setResetCounter] = useState(0)
  const [showTarget, setShowTarget] = useState(true)
  const [hintIndex, setHintIndex] = useState(0)
  const [showOptimal, setShowOptimal] = useState(false)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    keystrokesRef.current = 0
    setKeystrokes(0)
    setAllKeys([])
    setRecentKeys([])
    setHintIndex(0)
    setShowOptimal(false)
    setCompleted(false)
    setResetCounter((c) => c + 1)
  }, [lab])

  const handleCodeChange = (nextCode: string) => {
    if (!completed && isLabComplete(nextCode, lab.targetCode)) {
      setCompleted(true)
      onComplete(lab.id, keystrokesRef.current)
    }
  }

  const handleKeystroke = (label: string) => {
    keystrokesRef.current += 1
    setKeystrokes(keystrokesRef.current)
    setAllKeys((prev) => [...prev, label])
    setRecentKeys((prev) => [...prev.slice(-11), label])
  }

  const handleReset = () => {
    keystrokesRef.current = 0
    setKeystrokes(0)
    setAllKeys([])
    setRecentKeys([])
    setCompleted(false)
    setResetCounter((c) => c + 1)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          onClick={onPrevLab}
          disabled={!onPrevLab}
          className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Previous Lab
        </button>
        <span className="font-mono text-xs text-zinc-500">
          Lab {labIndex} of {totalLabs}
        </span>
        <button
          onClick={onNextLab}
          disabled={!onNextLab}
          className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next Lab
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-300">
              {TIER_META[lab.tier].label}
            </span>
            <span
              className={`rounded border px-2 py-0.5 text-xs font-medium ${CONTEXT_META[lab.context].badgeClass}`}
            >
              {CONTEXT_META[lab.context].label}
            </span>
            {bestKeystrokes !== undefined && (
              <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300">
                Best: {bestKeystrokes} keys
              </span>
            )}
          </div>
          <h2 className="text-xl font-semibold text-zinc-100">{lab.title}</h2>
          <p className="text-sm text-zinc-300">{lab.objective}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-center">
            <div className="text-[10px] tracking-wider text-zinc-500 uppercase">
              Keystrokes
            </div>
            <div className="font-mono text-lg font-bold text-zinc-100">
              {keystrokes}{' '}
              <span className="text-xs font-normal text-zinc-500">
                / par {lab.par}
              </span>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {completed && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-emerald-400" />
            <div>
              <div className="font-semibold text-emerald-200">
                Lab Complete! ({keystrokes} keystrokes · Par {lab.par})
              </div>
              <div className="text-xs text-emerald-300/80">
                {keystrokes <= lab.par
                  ? 'Pro efficiency! You hit or beat par.'
                  : 'Nice! Try resetting to beat par using the optimal sequence.'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowOptimal(true)}
              className="rounded-lg border border-emerald-500/40 bg-zinc-900/80 px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-zinc-800"
            >
              Compare with Optimal Steps
            </button>
            {onNextLab && (
              <button
                onClick={onNextLab}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
              >
                Next Lab
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <VimEditor
            initialCode={lab.starterCode}
            language={lab.language}
            resetKey={`${lab.id}-${resetCounter}`}
            onChange={handleCodeChange}
            onKeystroke={handleKeystroke}
          />

          <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-xs">
            <span className="shrink-0 font-medium text-zinc-500">
              Keystroke HUD:
            </span>
            <div className="flex flex-wrap gap-1 font-mono">
              {recentKeys.length === 0 ? (
                <span className="text-zinc-600">Waiting for input...</span>
              ) : (
                recentKeys.map((k, idx) => (
                  <span
                    key={`${k}-${idx}`}
                    className="rounded bg-zinc-800 px-1.5 py-0.5 text-emerald-300"
                  >
                    {k}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <button
              onClick={() => setShowTarget((v) => !v)}
              className="flex w-full items-center justify-between text-xs font-semibold text-zinc-300"
            >
              <span className="flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-zinc-400" />
                Target Output
              </span>
              <span className="text-zinc-500">{showTarget ? 'Hide' : 'Show'}</span>
            </button>
            {showTarget && (
              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-emerald-300">
                {lab.targetCode}
              </pre>
            )}
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                Hints ({hintIndex}/{lab.hints.length})
              </span>
              {hintIndex < lab.hints.length && (
                <button
                  onClick={() => setHintIndex((i) => i + 1)}
                  className="text-xs font-medium text-amber-300 hover:text-amber-200"
                >
                  Reveal Hint
                </button>
              )}
            </div>
            {hintIndex > 0 && (
              <ul className="space-y-1.5 text-xs text-zinc-300">
                {lab.hints.slice(0, hintIndex).map((h, i) => (
                  <li
                    key={i}
                    className="rounded-md bg-zinc-950/80 p-2 text-zinc-300"
                  >
                    {h}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                <Sparkles className="h-3.5 w-3.5 text-purple-400" />
                Optimal Solution
              </span>
              <button
                onClick={() => setShowOptimal((v) => !v)}
                className="text-xs font-medium text-purple-300 hover:text-purple-200"
              >
                {showOptimal ? 'Hide' : 'Reveal'}
              </button>
            </div>
            {showOptimal && (
              <div className="space-y-3 pt-1">
                <div className="space-y-1.5">
                  {lab.optimalSteps.map((step, i) => (
                    <div
                      key={i}
                      className="flex items-start justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950 p-2 text-xs"
                    >
                      <div className="flex items-start gap-2">
                        <span className="mt-0.5 font-mono text-[10px] text-zinc-500">
                          {i + 1}.
                        </span>
                        <div>
                          <code className="font-mono font-semibold text-purple-300">
                            {step.keys}
                          </code>
                          <p className="mt-0.5 text-[11px] text-zinc-400">
                            {step.description}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                        {countVimKeystrokes(step.keys)}k
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between rounded bg-zinc-950/80 px-2.5 py-1.5 text-[11px] text-zinc-400">
                  <span>Optimal Total</span>
                  <span className="font-mono font-semibold text-purple-300">
                    Par {lab.par} keys
                  </span>
                </div>

                <div className="space-y-1.5 border-t border-zinc-800 pt-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-zinc-300">
                      Your Run ({allKeys.length} keys)
                    </span>
                    <span
                      className={`font-mono ${
                        allKeys.length === 0
                          ? 'text-zinc-500'
                          : allKeys.length <= lab.par
                            ? 'text-emerald-400'
                            : 'text-amber-300'
                      }`}
                    >
                      {allKeys.length === 0
                        ? 'No keys yet'
                        : allKeys.length === lab.par
                          ? 'On Par'
                          : allKeys.length < lab.par
                            ? `${allKeys.length - lab.par} keys`
                            : `+${allKeys.length - lab.par} keys`}
                    </span>
                  </div>
                  {allKeys.length > 0 && (
                    <div className="flex max-h-24 flex-wrap gap-1 overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-950 p-2 font-mono text-[11px]">
                      {allKeys.map((k, idx) => (
                        <span
                          key={`${k}-${idx}`}
                          className="rounded bg-zinc-800 px-1.5 py-0.5 text-emerald-300"
                        >
                          {k}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <p className="text-xs text-zinc-400">{lab.optimalExplanation}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
