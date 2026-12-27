import { useEffect, useRef, useState } from 'react'
import { Columns2, FileCode2, Plus, Search, Square } from 'lucide-react'
import { VimLab } from '../types/vim'
import { VimEditor } from './VimEditor'

interface SandboxBuffer {
  id: string
  name: string
  language: VimLab['language']
  code: string
}

const STARTER_BUFFERS: SandboxBuffer[] = [
  {
    id: 'buf-app',
    name: 'App.tsx',
    language: 'jsx',
    code: `import { useAuth } from './useAuth'

export function App() {
  const { user, logout } = useAuth()
  return (
    <main className="p-6">
      <h1>Welcome, {user?.name ?? 'Guest'}</h1>
      <button onClick={logout}>Sign Out</button>
    </main>
  )
}`,
  },
  {
    id: 'buf-auth',
    name: 'useAuth.ts',
    language: 'jsx',
    code: `import { useState } from 'react'

export function useAuth() {
  const [user, setUser] = useState<{ name: string } | null>({
    name: 'Amo',
  })
  const logout = () => setUser(null)
  return { user, logout }
}`,
  },
  {
    id: 'buf-server',
    name: 'server.go',
    language: 'go',
    code: `package main

import "net/http"

func healthHandler(w http.ResponseWriter, r *http.Request) {
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write([]byte("ok"))
}`,
  },
]

export function MultiFileSandbox() {
  const [buffers, setBuffers] = useState<SandboxBuffer[]>(STARTER_BUFFERS)
  const [splitOpen, setSplitOpen] = useState(true)
  const [activePane, setActivePane] = useState<'left' | 'right'>('left')
  const [leftBufferId, setLeftBufferId] = useState(STARTER_BUFFERS[0].id)
  const [rightBufferId, setRightBufferId] = useState(STARTER_BUFFERS[1].id)
  const [recentKeys, setRecentKeys] = useState<string[]>([])
  const [grepQuery, setGrepQuery] = useState('')
  const [showCustomForm, setShowCustomForm] = useState(false)
  const [customName, setCustomName] = useState('Snippet.tsx')
  const [customLang, setCustomLang] = useState<VimLab['language']>('jsx')
  const [customCode, setCustomCode] = useState('')
  const leftPaneRef = useRef<HTMLDivElement | null>(null)
  const rightPaneRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const targetRef = activePane === 'left' ? leftPaneRef : rightPaneRef
    targetRef.current?.querySelector<HTMLElement>('.cm-content')?.focus()
  }, [activePane, splitOpen])

  useEffect(() => {
    let awaitingCtrlW = false
    const onKeyDown = (e: KeyboardEvent) => {
      if (awaitingCtrlW) {
        if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) {
          return
        }
        awaitingCtrlW = false
        const k = e.key.toLowerCase()
        if (k === 'v') {
          e.preventDefault()
          e.stopPropagation()
          setSplitOpen(true)
        } else if (k === 'o') {
          e.preventDefault()
          e.stopPropagation()
          setSplitOpen(false)
        } else if (k === 'w') {
          e.preventDefault()
          e.stopPropagation()
          setActivePane((p) => (p === 'left' ? 'right' : 'left'))
        } else if (k === 'h') {
          e.preventDefault()
          e.stopPropagation()
          setActivePane('left')
        } else if (k === 'l') {
          e.preventDefault()
          e.stopPropagation()
          setActivePane('right')
        }
        return
      }
      if (e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'w') {
        e.preventDefault()
        e.stopPropagation()
        awaitingCtrlW = true
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [])

  const leftBuffer =
    buffers.find((b) => b.id === leftBufferId) ?? buffers[0]
  const rightBuffer =
    buffers.find((b) => b.id === rightBufferId) ?? buffers[1] ?? buffers[0]

  const updateBufferCode = (id: string, nextCode: string) => {
    setBuffers((prev) =>
      prev.map((b) => (b.id === id ? { ...b, code: nextCode } : b)),
    )
  }

  const handleKeystroke = (label: string) => {
    setRecentKeys((prev) => [...prev.slice(-14), label])
  }

  const handleAddCustomBuffer = () => {
    if (!customCode.trim()) return
    const newBuf: SandboxBuffer = {
      id: `buf-${Date.now()}`,
      name: customName.trim() || 'Custom.tsx',
      language: customLang,
      code: customCode,
    }
    setBuffers((prev) => [...prev, newBuf])
    if (activePane === 'left') {
      setLeftBufferId(newBuf.id)
    } else {
      setRightBufferId(newBuf.id)
    }
    setCustomCode('')
    setShowCustomForm(false)
  }

  const grepResults = grepQuery.trim()
    ? buffers.flatMap((buf) =>
        buf.code.split('\n').flatMap((line, idx) =>
          line.toLowerCase().includes(grepQuery.toLowerCase())
            ? [
                {
                  bufferId: buf.id,
                  file: buf.name,
                  line: idx + 1,
                  text: line.trim(),
                },
              ]
            : [],
        ),
      )
    : []

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">
            Codebase Sandbox &amp; Splits
          </h2>
          <p className="text-xs text-zinc-400">
            Practice multi-buffer editing, splits (<code className="text-emerald-300">Ctrl+w v</code> / <code className="text-emerald-300">Ctrl+w o</code> / <code className="text-emerald-300">Ctrl+w w</code>), quickfix grep, or paste your own code.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSplitOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
          >
            {splitOpen ? (
              <>
                <Square className="h-3.5 w-3.5" />
                Single Pane
              </>
            ) : (
              <>
                <Columns2 className="h-3.5 w-3.5" />
                Vertical Split
              </>
            )}
          </button>
          <button
            onClick={() => setShowCustomForm((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
          >
            <Plus className="h-3.5 w-3.5" />
            Custom Buffer
          </button>
        </div>
      </div>

      {showCustomForm && (
        <div className="space-y-3 rounded-xl border border-emerald-500/30 bg-zinc-900/70 p-4">
          <div className="flex flex-wrap gap-2">
            <input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Filename (e.g. Button.tsx)"
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 outline-none focus:border-emerald-500"
            />
            <select
              value={customLang}
              onChange={(e) =>
                setCustomLang(e.target.value as VimLab['language'])
              }
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 outline-none"
            >
              <option value="jsx">React / TSX</option>
              <option value="vue">Vue SFC</option>
              <option value="go">Golang</option>
              <option value="markdown">Markdown / Prose</option>
            </select>
          </div>
          <textarea
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
            rows={5}
            placeholder="Paste your own code snippet here to practice Vim motions..."
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-500"
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowCustomForm(false)}
              className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              onClick={handleAddCustomBuffer}
              className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
            >
              Open Buffer
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {buffers.map((buf) => {
          const isLeft = leftBuffer.id === buf.id
          const isRight = splitOpen && rightBuffer.id === buf.id
          return (
            <button
              key={buf.id}
              onClick={() =>
                activePane === 'left'
                  ? setLeftBufferId(buf.id)
                  : setRightBufferId(buf.id)
              }
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-mono transition ${
                isLeft || isRight
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              {buf.name}
            </button>
          )
        })}
      </div>

      <div className={`grid gap-4 ${splitOpen ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
        <div
          ref={leftPaneRef}
          onClick={() => setActivePane('left')}
          className={`min-w-0 space-y-2 rounded-xl p-1 transition ${
            activePane === 'left' ? 'ring-1 ring-emerald-500/40' : ''
          }`}
        >
          <div className="flex items-center justify-between px-2 text-xs text-zinc-400">
            <span className="font-mono font-medium text-zinc-200">
              {leftBuffer.name}
            </span>
            <span>Pane 1 {activePane === 'left' ? '(Active)' : ''}</span>
          </div>
          <VimEditor
            initialCode={leftBuffer.code}
            language={leftBuffer.language}
            resetKey={leftBuffer.id}
            onChange={(code) => updateBufferCode(leftBuffer.id, code)}
            onKeystroke={handleKeystroke}
          />
        </div>

        {splitOpen && (
          <div
            ref={rightPaneRef}
            onClick={() => setActivePane('right')}
            className={`min-w-0 space-y-2 rounded-xl p-1 transition ${
              activePane === 'right' ? 'ring-1 ring-emerald-500/40' : ''
            }`}
          >
            <div className="flex items-center justify-between px-2 text-xs text-zinc-400">
              <span className="font-mono font-medium text-zinc-200">
                {rightBuffer.name}
              </span>
              <span>Pane 2 {activePane === 'right' ? '(Active)' : ''}</span>
            </div>
            <VimEditor
              initialCode={rightBuffer.code}
              language={rightBuffer.language}
              resetKey={rightBuffer.id}
              onChange={(code) => updateBufferCode(rightBuffer.id, code)}
              onKeystroke={handleKeystroke}
            />
          </div>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5 text-xs">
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

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 space-y-2">
          <div className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-zinc-400" />
            <input
              value={grepQuery}
              onChange={(e) => setGrepQuery(e.target.value)}
              placeholder="Project-wide grep (Quickfix list across all buffers)..."
              className="w-full bg-transparent text-xs text-zinc-100 outline-none placeholder:text-zinc-500"
            />
          </div>
          {grepResults.length > 0 && (
            <div className="max-h-32 space-y-1 overflow-y-auto border-t border-zinc-800 pt-2">
              {grepResults.map((hit, idx) => (
                <button
                  key={`${hit.bufferId}-${hit.line}-${idx}`}
                  onClick={() =>
                    activePane === 'left'
                      ? setLeftBufferId(hit.bufferId)
                      : setRightBufferId(hit.bufferId)
                  }
                  className="flex w-full items-center gap-2 rounded px-2 py-1 text-left font-mono text-[11px] text-zinc-300 hover:bg-zinc-800"
                >
                  <span className="shrink-0 text-emerald-400">
                    {hit.file}:{hit.line}
                  </span>
                  <span className="truncate text-zinc-400">{hit.text}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
