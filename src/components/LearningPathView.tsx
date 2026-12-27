import { useState } from 'react'
import { ArrowRight, CheckCircle2, Play, Shuffle } from 'lucide-react'
import {
  CONTEXT_META,
  SkillTier,
  StackContext,
  TIER_META,
  UserProgress,
  VimLab,
} from '../types/vim'

interface LearningPathViewProps {
  labs: VimLab[]
  progress: UserProgress
  onSelectLab: (labId: string) => void
}

const TIERS: SkillTier[] = [1, 2, 3, 4]
const STACK_FILTERS: Array<{ id: StackContext | 'all'; label: string }> = [
  { id: 'all', label: 'All Stacks' },
  { id: 'react', label: 'React / TSX' },
  { id: 'vue', label: 'Vue SFC' },
  { id: 'go', label: 'Golang' },
  { id: 'general', label: 'General Code' },
  { id: 'prose', label: 'Prose / Docs' },
]

export function LearningPathView({
  labs,
  progress,
  onSelectLab,
}: LearningPathViewProps) {
  const [stackFilter, setStackFilter] = useState<StackContext | 'all'>('all')
  const completedCount = Object.keys(progress.completedLabs).length
  const totalCount = labs.length
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0
  const nextUncompleted =
    labs.find((l) => !progress.completedLabs[l.id]) ?? labs[0]

  const visibleLabs =
    stackFilter === 'all'
      ? labs
      : labs.filter((l) => l.context === stackFilter)

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-zinc-100">
              Codebase-First Vim Progression
            </h2>
            <p className="text-sm text-zinc-400">
              Build muscle memory step-by-step in real React, Vue, and Go codebases.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="font-mono text-xl font-bold text-emerald-400">
                {completedCount} / {totalCount}
              </div>
              <div className="text-xs text-zinc-500">{pct}% mastered</div>
            </div>
            {nextUncompleted && (
              <button
                onClick={() => onSelectLab(nextUncompleted.id)}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
              >
                Continue Next Lab
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              onClick={() => {
                const pool = labs.filter((l) => !progress.completedLabs[l.id])
                const source = pool.length > 0 ? pool : labs
                const pick = source[Math.floor(Math.random() * source.length)]
                if (pick) onSelectLab(pick.id)
              }}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-700"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Random Drill
            </button>
          </div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {STACK_FILTERS.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setStackFilter(filter.id)}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                stackFilter === filter.id
                  ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                  : 'bg-zinc-800/70 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {TIERS.map((tier) => {
          const tierLabs = visibleLabs.filter((l) => l.tier === tier)
          if (tierLabs.length === 0) return null
          const tierDone = tierLabs.filter(
            (l) => progress.completedLabs[l.id],
          ).length
          return (
            <section key={tier} className="space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-zinc-100">
                    {TIER_META[tier].label}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {TIER_META[tier].subtitle}
                  </p>
                </div>
                <span className="font-mono text-xs text-zinc-400">
                  {tierDone} / {tierLabs.length} completed
                </span>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {tierLabs.map((lab) => {
                  const done = progress.completedLabs[lab.id]
                  return (
                    <button
                      key={lab.id}
                      onClick={() => onSelectLab(lab.id)}
                      className="group flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 text-left transition hover:border-emerald-500/40 hover:bg-zinc-900"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded border px-2 py-0.5 text-[11px] font-medium ${CONTEXT_META[lab.context].badgeClass}`}
                          >
                            {CONTEXT_META[lab.context].label}
                          </span>
                          {done ? (
                            <span className="flex items-center gap-1 text-xs font-medium text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {done.bestKeystrokes} keys (par {lab.par})
                            </span>
                          ) : (
                            <span className="font-mono text-xs text-zinc-500">
                              Par {lab.par}
                            </span>
                          )}
                        </div>
                        <div className="font-medium text-zinc-100 group-hover:text-emerald-300">
                          {lab.title}
                        </div>
                        <p className="text-xs text-zinc-400 line-clamp-2">
                          {lab.objective}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                        <Play className="h-3.5 w-3.5" />
                        {done ? 'Replay Lab' : 'Start Lab'}
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
