import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy, Search, Terminal, X } from 'lucide-react'
import { CONTEXT_META, StackContext, VimLab, VimTip } from '../types/vim'
import { formatTipAsMarkdown, searchTipsAndLabs } from '../utils/vimHelpers'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  tips: VimTip[]
  labs: VimLab[]
  onSelectLab: (labId: string) => void
}

const CONTEXT_FILTERS: Array<{ id: StackContext | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'react', label: 'React' },
  { id: 'vue', label: 'Vue' },
  { id: 'go', label: 'Golang' },
  { id: 'general', label: 'General' },
  { id: 'prose', label: 'Prose' },
]

export function CommandPalette({
  isOpen,
  onClose,
  tips,
  labs,
  onSelectLab,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [contextFilter, setContextFilter] = useState<StackContext | 'all'>('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      queueMicrotask(() => inputRef.current?.focus())
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const results = useMemo(
    () => searchTipsAndLabs(query, contextFilter, tips, labs),
    [query, contextFilter, tips, labs],
  )

  if (!isOpen) return null

  const handleCopyTip = async (tip: VimTip) => {
    try {
      await navigator.clipboard.writeText(formatTipAsMarkdown(tip))
      setCopiedId(tip.id)
      setTimeout(() => setCopiedId(null), 1500)
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-16 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-zinc-800 px-4 py-3">
          <Search className="h-4 w-4 text-zinc-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search by intent (e.g. "delete inside jsx tag", "go struct tag", "macro")...'
            className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-zinc-800 bg-zinc-950/60 px-4 py-2">
          {CONTEXT_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setContextFilter(f.id)}
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition ${
                contextFilter === f.id
                  ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {results.labs.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                Interactive Labs ({results.labs.length})
              </div>
              <div className="space-y-1">
                {results.labs.slice(0, 4).map((lab) => (
                  <button
                    key={lab.id}
                    onClick={() => {
                      onSelectLab(lab.id)
                      onClose()
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-zinc-800/80"
                  >
                    <div className="flex items-center gap-2.5">
                      <Terminal className="h-4 w-4 text-emerald-400" />
                      <div>
                        <div className="text-sm font-medium text-zinc-100">
                          {lab.title}
                        </div>
                        <div className="text-xs text-zinc-400 line-clamp-1">
                          {lab.objective}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`ml-3 shrink-0 rounded border px-2 py-0.5 text-[11px] ${CONTEXT_META[lab.context].badgeClass}`}
                    >
                      {CONTEXT_META[lab.context].label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="px-2 pb-1.5 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Vim Tips &amp; Tricks ({results.tips.length})
            </div>
            {results.tips.length === 0 ? (
              <div className="px-3 py-6 text-center text-sm text-zinc-500">
                No matching tips found. Try another keyword or filter.
              </div>
            ) : (
              <div className="space-y-1.5">
                {results.tips.map((tip) => (
                  <div
                    key={tip.id}
                    className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-zinc-100">
                            {tip.title}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] ${CONTEXT_META[tip.context].badgeClass}`}
                          >
                            {CONTEXT_META[tip.context].label}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-400">
                          {tip.explanation}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <code className="rounded bg-zinc-800 px-2 py-1 font-mono text-xs font-semibold text-emerald-300">
                          {tip.keys}
                        </code>
                        <button
                          onClick={() => handleCopyTip(tip)}
                          title="Copy as Markdown"
                          className="rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                        >
                          {copiedId === tip.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
