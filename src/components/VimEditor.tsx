import { useEffect, useRef, useState } from 'react'
import { EditorState, Extension } from '@codemirror/state'
import { EditorView, keymap, lineNumbers } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { oneDark } from '@codemirror/theme-one-dark'
import { javascript } from '@codemirror/lang-javascript'
import { vue } from '@codemirror/lang-vue'
import { go } from '@codemirror/lang-go'
import { markdown } from '@codemirror/lang-markdown'
import { getCM, vim } from '@replit/codemirror-vim'
import { VimLab } from '../types/vim'

interface VimEditorProps {
  initialCode: string
  language: VimLab['language']
  resetKey: string
  onChange: (code: string) => void
  onKeystroke: (keyLabel: string) => void
}

function getLanguageExtension(language: VimLab['language']): Extension {
  switch (language) {
    case 'jsx':
      return javascript({ jsx: true, typescript: true })
    case 'vue':
      return vue()
    case 'go':
      return go()
    case 'markdown':
      return markdown()
  }
}

function formatKeyLabel(e: KeyboardEvent): string | null {
  if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key)) {
    return null
  }
  if (e.key === 'Escape') return '<Esc>'
  if (e.key === 'Enter') return '<CR>'
  if (e.key === 'Backspace') return '<BS>'
  if (e.key === 'Tab') return '<Tab>'
  if (e.ctrlKey && e.key.length === 1) return `<C-${e.key}>`
  if (e.key === ' ') return '<Space>'
  return e.key
}

export function VimEditor({
  initialCode,
  language,
  resetKey,
  onChange,
  onKeystroke,
}: VimEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef<EditorView | null>(null)
  const [vimMode, setVimMode] = useState<string>('NORMAL')

  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const onKeystrokeRef = useRef(onKeystroke)
  onKeystrokeRef.current = onKeystroke

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onChangeRef.current(update.state.doc.toString())
      }
    })

    const handleDomKeyDown = (event: KeyboardEvent) => {
      const label = formatKeyLabel(event)
      if (label) {
        onKeystrokeRef.current(label)
      }
      // Read Vim mode on next microtask after CodeMirror Vim processes the key
      queueMicrotask(() => {
        if (!viewRef.current) return
        const cm = getCM(viewRef.current)
        const mode = cm?.state?.vim?.mode ?? 'normal'
        setVimMode(mode.toUpperCase())
      })
    }
    el.addEventListener('keydown', handleDomKeyDown, true)

    const state = EditorState.create({
      doc: initialCode,
      extensions: [
        vim(),
        lineNumbers(),
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        getLanguageExtension(language),
        oneDark,
        updateListener,
        EditorView.theme({
          '&': {
            fontSize: '14px',
            minHeight: '240px',
            backgroundColor: '#09090b',
          },
          '.cm-scroller': {
            fontFamily:
              'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          },
          '.cm-gutters': {
            backgroundColor: '#09090b',
            borderRight: '1px solid #27272a',
          },
        }),
      ],
    })

    const view = new EditorView({
      state,
      parent: el,
    })
    viewRef.current = view
    setVimMode('NORMAL')
    view.focus()

    return () => {
      el.removeEventListener('keydown', handleDomKeyDown, true)
      view.destroy()
      viewRef.current = null
    }
  }, [initialCode, language, resetKey])

  const modeBadgeColor =
    vimMode === 'INSERT'
      ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
      : vimMode === 'VISUAL'
        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`rounded border px-2 py-0.5 font-mono font-semibold ${modeBadgeColor}`}
          >
            {vimMode}
          </span>
          <span className="text-zinc-400">
            Click editor &amp; type Vim motions
          </span>
        </div>
        <span className="font-mono text-zinc-500 uppercase">{language}</span>
      </div>
      <div ref={containerRef} />
    </div>
  )
}
