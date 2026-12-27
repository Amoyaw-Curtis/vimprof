import { useEffect, useRef, useState } from 'react'
import { EditorState, Extension } from '@codemirror/state'
import { EditorView, drawSelection, keymap, lineNumbers } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { oneDark } from '@codemirror/theme-one-dark'
import { javascript } from '@codemirror/lang-javascript'
import { vue } from '@codemirror/lang-vue'
import { go } from '@codemirror/lang-go'
import { markdown } from '@codemirror/lang-markdown'
import { getCM, Vim, vim } from '@replit/codemirror-vim'
import { VimLab } from '../types/vim'
import {
  adjustNumberInLine,
  findTagRange,
  resolveExLineAddress,
} from '../utils/vimHelpers'

let vimExtensionsRegistered = false

function ensureVimCustomExtensions() {
  if (vimExtensionsRegistered) return
  vimExtensionsRegistered = true

  const registerAdjust = (name: string, sign: 1 | -1) => {
    Vim.defineAction(name, (cm, actionArgs) => {
      const count = actionArgs.repeat || 1
      const cursor = cm.getCursor()
      const lastLine = cm.lastLine()
      for (let line = cursor.line; line <= lastLine; line++) {
        const lineText = cm.getLine(line)
        const startCh = line === cursor.line ? cursor.ch : 0
        const result = adjustNumberInLine(lineText, startCh, sign * count)
        if (!result) continue
        cm.replaceRange(
          result.replacement,
          { line, ch: result.start },
          { line, ch: result.end },
        )
        cm.setCursor({
          line,
          ch: result.start + result.replacement.length - 1,
        })
        return
      }
    })
  }

  registerAdjust('incrementNumber', 1)
  registerAdjust('decrementNumber', -1)

  Vim.mapCommand('<C-a>', 'action', 'incrementNumber', {}, { context: 'normal' })
  Vim.mapCommand('<C-x>', 'action', 'decrementNumber', {}, { context: 'normal' })

  const registerTagMotion = (name: string, inner: boolean, keys: string) => {
    Vim.defineMotion(name, (cm, head) => {
      const docText = cm.getValue()
      const offset = cm.indexFromPos(head)
      const range = findTagRange(docText, offset, inner)
      if (!range) return head
      const start = cm.posFromIndex(range.from)
      const end = cm.posFromIndex(range.to)
      return [start, end]
    })
    Vim.mapCommand(keys, 'motion', name, {}, {})
  }

  registerTagMotion('innerTagMotion', true, 'it')
  registerTagMotion('aroundTagMotion', false, 'at')

  const copyHandler: Parameters<typeof Vim.defineEx>[2] = (cm, params) => {
    const curLine = cm.getCursor().line
    const lastLine = cm.lastLine()
    const start = Math.max(0, Math.min(lastLine, params.line ?? curLine))
    const end = Math.max(start, Math.min(lastLine, params.lineEnd ?? start))
    const dest = resolveExLineAddress(params.argString ?? '', curLine, lastLine)
    if (dest === null) return

    const lines = cm.getValue().split('\n')
    const copied = lines.slice(start, end + 1)
    lines.splice(dest + 1, 0, ...copied)
    cm.setValue(lines.join('\n'))
    cm.setCursor({ line: dest + copied.length, ch: 0 })
  }

  Vim.defineEx('copy', 'co', copyHandler)
  Vim.defineEx('t', 't', copyHandler)

  Vim.defineEx('move', 'm', (cm, params) => {
    const curLine = cm.getCursor().line
    const lastLine = cm.lastLine()
    const start = Math.max(0, Math.min(lastLine, params.line ?? curLine))
    const end = Math.max(start, Math.min(lastLine, params.lineEnd ?? start))
    const dest = resolveExLineAddress(params.argString ?? '', curLine, lastLine)
    if (dest === null || (dest >= start - 1 && dest <= end)) return

    const lines = cm.getValue().split('\n')
    const count = end - start + 1
    const moved = lines.splice(start, count)
    const insertAt = dest > end ? dest - count + 1 : dest + 1
    lines.splice(insertAt, 0, ...moved)
    cm.setValue(lines.join('\n'))
    cm.setCursor({ line: insertAt + moved.length - 1, ch: 0 })
  })
}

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
  const [recordingReg, setRecordingReg] = useState<string | null>(null)

  const initialCodeRef = useRef(initialCode)
  initialCodeRef.current = initialCode
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const onKeystrokeRef = useRef(onKeystroke)
  onKeystrokeRef.current = onKeystroke

  useEffect(() => {
    ensureVimCustomExtensions()
    const el = containerRef.current
    if (!el) return

    const initialMacroState = Vim.getVimGlobalState_()?.macroModeState
    if (initialMacroState?.isRecording) {
      initialMacroState.exitMacroRecordMode()
    }
    setRecordingReg(null)

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onChangeRef.current(update.state.doc.toString())
      }
    })

    let awaitingInsertRegister = false

    const handleDomKeyDown = (event: KeyboardEvent) => {
      const view = viewRef.current
      const cm = view ? getCM(view) : null
      const inInsert = Boolean(cm?.state?.vim?.insertMode)

      if (awaitingInsertRegister) {
        if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(event.key)) {
          return
        }
        awaitingInsertRegister = false
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          return
        }
        if (event.key.length === 1 && view) {
          event.preventDefault()
          event.stopPropagation()
          onKeystrokeRef.current(event.key)
          const regText =
            Vim.getRegisterController().getRegister(event.key)?.toString() ?? ''
          if (regText) {
            view.dispatch(view.state.replaceSelection(regText))
          }
          return
        }
      }

      if (
        inInsert &&
        event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        event.key.toLowerCase() === 'r'
      ) {
        event.preventDefault()
        event.stopPropagation()
        awaitingInsertRegister = true
        onKeystrokeRef.current('<C-r>')
        return
      }

      const label = formatKeyLabel(event)
      if (label) {
        onKeystrokeRef.current(label)
      }
      // Read Vim mode on next microtask after CodeMirror Vim processes the key
      queueMicrotask(() => {
        if (!viewRef.current) return
        const cm = getCM(viewRef.current)
        const vimState = cm?.state?.vim
        const mode = vimState?.visualBlock
          ? 'VISUAL BLOCK'
          : (vimState?.mode ?? 'normal').toUpperCase()
        setVimMode(mode)
        const macroState = Vim.getVimGlobalState_()?.macroModeState
        setRecordingReg(
          macroState?.isRecording ? macroState.latestRegister || '?' : null,
        )
      })
    }
    el.addEventListener('keydown', handleDomKeyDown, true)

    const state = EditorState.create({
      doc: initialCodeRef.current,
      extensions: [
        EditorState.allowMultipleSelections.of(true),
        drawSelection(),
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
          '.cm-content': {
            color: '#f4f4f5',
            caretColor: '#38bdf8',
          },
          '.cm-cursor, .cm-dropCursor': {
            borderLeftColor: '#38bdf8',
            borderLeftWidth: '2px',
          },
          '.cm-fat-cursor': {
            backgroundColor: '#10b981 !important',
            color: '#09090b !important',
          },
          '&:not(.cm-focused) .cm-fat-cursor': {
            backgroundColor: 'rgba(16, 185, 129, 0.35) !important',
            outline: '1px solid #10b981',
          },
          '.cm-activeLine': {
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
          },
          '.cm-vim-panel': {
            backgroundColor: '#18181b',
            color: '#f4f4f5',
            padding: '4px 8px',
            borderTop: '1px solid #27272a',
          },
          '.cm-vim-panel input': {
            color: '#f4f4f5',
            backgroundColor: 'transparent',
            outline: 'none',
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
  }, [language, resetKey])

  const modeBadgeColor =
    vimMode === 'INSERT'
      ? 'bg-sky-500 text-zinc-950 border-sky-400'
      : vimMode.startsWith('VISUAL')
        ? 'bg-amber-400 text-zinc-950 border-amber-300'
        : 'bg-emerald-500 text-zinc-950 border-emerald-400'

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`rounded border px-2 py-0.5 font-mono font-semibold ${modeBadgeColor}`}
          >
            {vimMode}
          </span>
          {recordingReg && (
            <span className="rounded border border-rose-500/40 bg-rose-500/20 px-2 py-0.5 font-mono font-semibold text-rose-300">
              RECORDING @{recordingReg}
            </span>
          )}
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
