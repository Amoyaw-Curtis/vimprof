import { useMemo, useState } from 'react'
import { Bookmark, Check, Copy } from 'lucide-react'
import {
  CONTEXT_META,
  SkillTier,
  StackContext,
  TIER_META,
  VimTip,
} from '../types/vim'
import { formatTipAsMarkdown } from '../utils/vimHelpers'

interface CheatSheetViewProps {
  tips: VimTip[]
  bookmarkedTips: string[]
  onToggleBookmark: (tipId: string) => void
}

const CONTEXT_OPTIONS: Array<{ id: StackContext | 'all'; label: string }> = [
  { id: 'all', label: 'All Stacks' },
  { id: 'react', label: 'React / TSX' },
  { id: 'vue', label: 'Vue SFC' },
  { id: 'go', label: 'Golang' },
  { id: 'general', label: 'General' },
  { id: 'prose', label: 'Prose' },
]

export function CheatSheetView({
  tips,
  bookmarkedTips,
  onToggleBookmark,
}: CheatSheetViewProps) {
  const [contextFilter, setContextFilter] = useState<StackContext | 'all'>('all')
  const [tierFilter, setTierFilter] = useState<SkillTier | 'all'>('all')
  const [onlyBookmarked, setOnlyBookmarked] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return tips.filter((tip) => {
      if (contextFilter !== 'all' && tip.context !== contextFilter) return false
      if (tierFilter !== 'all' && tip.tier !== tierFilter) return false
      if (onlyBookmarked && !bookmarkedTips.includes(tip.id)) return false
      return true
    })
  }, [tips, contextFilter, tierFilter, onlyBookmarked, bookmarkedTips])

  const handleCopy = async (tip: VimTip) => {
    try {
      await navigator.clipboard.writeText(formatTipAsMarkdown(tip))
      setCopiedId(tip.id)
      setTimeout(() => setCopiedId(null), 1500)
    } catch {
      // Ignore clipboard errors
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
        <div className="flex flex-wrap gap-1.5">
          {CONTEXT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setContextFilter(opt.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                contextFilter === opt.id
                  ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                  : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={tierFilter}
            onChange={(e) =>
              setTierFilter(
                e.target.value === 'all'
                  ? 'all'
                  : (Number(e.target.value) as SkillTier),
              )
            }
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="all">All Tiers</option>
            <option value="1">Tier 1 · Survival</option>
            <option value="2">Tier 2 · Vim Grammar</option>
            <option value="3">Tier 3 · Speed &amp; Precision</option>
            <option value="4">Tier 4 · Pro Power</option>
          </select>

          <button
            onClick={() => setOnlyBookmarked((v) => !v)}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
              onlyBookmarked
                ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Saved ({bookmarkedTips.length})
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((tip) => {
          const isSaved = bookmarkedTips.includes(tip.id)
          return (
            <div
              key={tip.id}
              className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-medium ${CONTEXT_META[tip.context].badgeClass}`}
                    >
                      {CONTEXT_META[tip.context].label}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      {TIER_META[tip.tier].label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onToggleBookmark(tip.id)}
                      title="Bookmark tip"
                      className={`rounded p-1 ${
                        isSaved
                          ? 'text-amber-400'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={isSaved ? 'currentColor' : 'none'}
                      />
                    </button>
                    <button
                      onClick={() => handleCopy(tip)}
                      title="Copy as Markdown for Amonote"
                      className="rounded p-1 text-zinc-500 hover:text-zinc-300"
                    >
                      {copiedId === tip.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <h3 className="font-medium text-zinc-100">{tip.title}</h3>
                <code className="inline-block rounded bg-zinc-950 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-300 ring-1 ring-zinc-800">
                  {tip.keys}
                </code>
                <p className="text-xs leading-relaxed text-zinc-400">
                  {tip.explanation}
                </p>
              </div>

              {tip.exampleBefore && tip.exampleAfter && (
                <div className="mt-3 rounded-lg border border-zinc-800/80 bg-zinc-950 p-2.5 font-mono text-[11px] text-zinc-300">
                  <div className="text-zinc-500">{tip.exampleBefore}</div>
                  <div className="text-emerald-300">{tip.exampleAfter}</div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
