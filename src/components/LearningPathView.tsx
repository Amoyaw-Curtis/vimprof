import { CheckCircle2, Play } from 'lucide-react'
import {
  CONTEXT_META,
  SkillTier,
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

export function LearningPathView({
  labs,
  progress,
  onSelectLab,
}: LearningPathViewProps) {
  const completedCount = Object.keys(progress.completedLabs).length
  const totalCount = labs.length
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-zinc-100">
              Basics → Pro Progression
            </h2>
            <p className="text-sm text-zinc-400">
              Build muscle memory in real React, Vue, Go, and Prose snippets.
            </p>
          </div>
          <div className="text-right">
            <div className="font-mono text-xl font-bold text-emerald-400">
              {completedCount} / {totalCount}
            </div>
            <div className="text-xs text-zinc-500">{pct}% mastered</div>
          </div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="space-y-6">
        {TIERS.map((tier) => {
          const tierLabs = labs.filter((l) => l.tier === tier)
          if (tierLabs.length === 0) return null
          return (
            <section key={tier} className="space-y-3">
              <div>
                <h3 className="text-base font-semibold text-zinc-100">
                  {TIER_META[tier].label}
                </h3>
                <p className="text-xs text-zinc-400">
                  {TIER_META[tier].subtitle}
                </p>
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
