import { useEffect, useRef, useState } from 'react'
import { Eye, Play, RotateCcw, Timer, Trophy } from 'lucide-react'
import { CONTEXT_META, StackContext, VimLab } from '../types/vim'
import { isLabComplete } from '../utils/vimHelpers'
import { VimEditor } from './VimEditor'

interface SpeedRunViewProps {
  labs: VimLab[]
}

const BEST_TIME_KEY = 'vimprof_speedrun_best_v1'

const STACK_OPTIONS: Array<{ id: StackContext | 'all'; label: string }> = [
  { id: 'all', label: 'All Stacks' },
  { id: 'react', label: 'React / TSX' },
  { id: 'vue', label: 'Vue SFC' },
  { id: 'go', label: 'Golang' },
]

function formatMs(ms: number): string {
  const totalSec = ms / 1000
  const mins = Math.floor(totalSec / 60)
  const secs = (totalSec % 60).toFixed(1).padStart(4, '0')
  return `${String(mins).padStart(2, '0')}:${secs}`
}

export function SpeedRunView({ labs }: SpeedRunViewProps) {
  const [stack, setStack] = useState<StackContext | 'all'>('all')
  const [status, setStatus] = useState<'idle' | 'running' | 'done'>('idle')
  const [gauntlet, setGauntlet] = useState<VimLab[]>([])
  const [index, setIndex] = useState(0)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [totalKeys, setTotalKeys] = useState(0)
  const [bestMs, setBestMs] = useState<number | null>(() => {
    try {
      const raw = localStorage.getItem(BEST_TIME_KEY)
      return raw ? Number(raw) : null
    } catch {
      return null
    }
  })

  const startRef = useRef<number>(0)
  const keysRef = useRef<number>(0)

  useEffect(() => {
    if (status !== 'running') return
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startRef.current)
    }, 100)
    return () => window.clearInterval(id)
  }, [status])

  const startRun = () => {
    const pool =
      stack === 'all' ? labs : labs.filter((l) => l.context === stack)
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 5)
    setGauntlet(shuffled)
    setIndex(0)
    keysRef.current = 0
    setTotalKeys(0)
    setElapsedMs(0)
    startRef.current = Date.now()
    setStatus('running')
  }

  const currentLab = gauntlet[index]
  const totalPar = gauntlet.reduce((sum, l) => sum + l.par, 0)

  const handleCodeChange = (nextCode: string) => {
    if (status !== 'running' || !currentLab) return
    if (isLabComplete(nextCode, currentLab.targetCode)) {
      if (index + 1 < gauntlet.length) {
        setIndex((i) => i + 1)
      } else {
        const finalMs = Date.now() - startRef.current
        setElapsedMs(finalMs)
        setStatus('done')
        if (bestMs === null || finalMs < bestMs) {
          setBestMs(finalMs)
          try {
            localStorage.setItem(BEST_TIME_KEY, String(finalMs))
          } catch {
            // ignore storage errors
          }
        }
      }
    }
  }

  const handleKeystroke = () => {
    keysRef.current += 1
    setTotalKeys(keysRef.current)
  }

  if (status === 'idle') {
    return (
      <div className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
          <Timer className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-zinc-100">
            5-Lab Speed-Run Gauntlet
          </h2>
          <p className="text-sm text-zinc-400">
            Complete 5 random codebase labs back-to-back against the clock. Build automatic muscle memory under pressure.
          </p>
        </div>

        {bestMs !== null && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300">
            <Trophy className="h-3.5 w-3.5" />
            Personal Best: {formatMs(bestMs)}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-2">
          {STACK_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setStack(opt.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                stack === opt.id
                  ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                  : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          onClick={startRun}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
        >
          <Play className="h-4 w-4" />
          Start 5-Lab Gauntlet
        </button>
      </div>
    )
  }

  if (status === 'done') {
    const grade =
      totalKeys <= totalPar
        ? 'S'
        : totalKeys <= Math.ceil(totalPar * 1.4)
          ? 'A'
          : 'B'
    return (
      <div className="mx-auto max-w-xl space-y-5 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
        <Trophy className="mx-auto h-10 w-10 text-emerald-400" />
        <h2 className="text-2xl font-bold text-emerald-200">
          Gauntlet Complete!
        </h2>
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
            <div className="text-[11px] text-zinc-500 uppercase">Time</div>
            <div className="font-mono text-lg font-bold text-zinc-100">
              {formatMs(elapsedMs)}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
            <div className="text-[11px] text-zinc-500 uppercase">Keystrokes</div>
            <div className="font-mono text-lg font-bold text-zinc-100">
              {totalKeys}{' '}
              <span className="text-xs font-normal text-zinc-500">
                / {totalPar}
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
            <div className="text-[11px] text-zinc-500 uppercase">Grade</div>
            <div className="font-mono text-lg font-bold text-emerald-400">
              {grade}
            </div>
          </div>
        </div>
        <button
          onClick={startRun}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
        >
          <RotateCcw className="h-4 w-4" />
          Run Again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-300">
              Lab {index + 1} / {gauntlet.length}
            </span>
            <span
              className={`rounded border px-2 py-0.5 text-xs font-medium ${CONTEXT_META[currentLab.context].badgeClass}`}
            >
              {CONTEXT_META[currentLab.context].label}
            </span>
          </div>
          <h3 className="text-base font-semibold text-zinc-100">
            {currentLab.title}
          </h3>
          <p className="text-xs text-zinc-300">{currentLab.objective}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-center">
            <div className="text-[10px] text-zinc-500 uppercase">Timer</div>
            <div className="font-mono text-base font-bold text-emerald-400">
              {formatMs(elapsedMs)}
            </div>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-center">
            <div className="text-[10px] text-zinc-500 uppercase">Keys</div>
            <div className="font-mono text-base font-bold text-zinc-100">
              {totalKeys}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0">
          <VimEditor
            initialCode={currentLab.starterCode}
            language={currentLab.language}
            resetKey={`speedrun-${index}-${currentLab.id}`}
            onChange={handleCodeChange}
            onKeystroke={handleKeystroke}
          />
        </div>
        <div className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
            <Eye className="h-3.5 w-3.5 text-zinc-400" />
            Target Output
          </div>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-emerald-300">
            {currentLab.targetCode}
          </pre>
        </div>
      </div>
    </div>
  )
}
