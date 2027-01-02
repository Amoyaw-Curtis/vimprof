import { useEffect, useState } from 'react'
import { BookOpen, Columns2, Compass, Database, Keyboard, Search, Terminal, Timer } from 'lucide-react'
import { VIM_LABS } from './data/labs'
import { VIM_TIPS } from './data/tips'
import { useProgress } from './hooks/useProgress'
import { CommandPalette } from './components/CommandPalette'
import { LearningPathView } from './components/LearningPathView'
import { LabView } from './components/LabView'
import { CheatSheetView } from './components/CheatSheetView'
import { MultiFileSandbox } from './components/MultiFileSandbox'
import { SpeedRunView } from './components/SpeedRunView'
import { CornePlaygroundView } from './components/CornePlaygroundView'
import { DataBackupModal } from './components/DataBackupModal'

type ActiveTab = 'path' | 'labs' | 'speedrun' | 'sandbox' | 'corne' | 'cheatsheet'

const VALID_TABS: readonly ActiveTab[] = [
  'path',
  'labs',
  'speedrun',
  'sandbox',
  'corne',
  'cheatsheet',
]
const ACTIVE_TAB_STORAGE_KEY = 'vimprof_active_tab_v1'
const ACTIVE_LAB_STORAGE_KEY = 'vimprof_active_lab_v1'

function parseHashState(): { tab?: ActiveTab; labId?: string } {
  const raw = window.location.hash.replace(/^#/, '')
  if (!raw) return {}
  const [tabPart, labPart] = raw.split('/')
  const tab = VALID_TABS.includes(tabPart as ActiveTab) ? (tabPart as ActiveTab) : undefined
  const labId =
    labPart && VIM_LABS.some((l) => l.id === labPart) ? labPart : undefined
  return { tab, labId }
}

function loadInitialTab(): ActiveTab {
  const { tab: hashTab } = parseHashState()
  if (hashTab) return hashTab
  try {
    const saved = localStorage.getItem(ACTIVE_TAB_STORAGE_KEY)
    if (saved && VALID_TABS.includes(saved as ActiveTab)) {
      return saved as ActiveTab
    }
  } catch {
    // Ignore storage errors
  }
  return 'path'
}

function loadInitialLabId(): string {
  const { labId: hashLab } = parseHashState()
  if (hashLab) return hashLab
  try {
    const saved = localStorage.getItem(ACTIVE_LAB_STORAGE_KEY)
    if (saved && VIM_LABS.some((l) => l.id === saved)) {
      return saved
    }
  } catch {
    // Ignore storage errors
  }
  return VIM_LABS[0].id
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(loadInitialTab)
  const [activeLabId, setActiveLabId] = useState<string>(loadInitialLabId)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [backupOpen, setBackupOpen] = useState(false)
  const { progress, markLabComplete, toggleBookmark } = useProgress()

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, activeTab)
      localStorage.setItem(ACTIVE_LAB_STORAGE_KEY, activeLabId)
    } catch {
      // Ignore storage errors
    }
    const nextHash = activeTab === 'labs' ? `#labs/${activeLabId}` : `#${activeTab}`
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash)
    }
  }, [activeTab, activeLabId])

  useEffect(() => {
    const handleHashChange = () => {
      const { tab, labId } = parseHashState()
      if (tab) setActiveTab(tab)
      if (labId) setActiveLabId(labId)
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((open) => !open)
        return
      }
      if ((e.metaKey || e.ctrlKey) && e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1
        if (VALID_TABS[idx]) {
          e.preventDefault()
          setActiveTab(VALID_TABS[idx])
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const activeLabIndex = VIM_LABS.findIndex((l) => l.id === activeLabId)
  const activeLab = VIM_LABS[activeLabIndex] ?? VIM_LABS[0]
  const prevLab = activeLabIndex > 0 ? VIM_LABS[activeLabIndex - 1] : undefined
  const nextLab =
    activeLabIndex >= 0 && activeLabIndex < VIM_LABS.length - 1
      ? VIM_LABS[activeLabIndex + 1]
      : undefined

  const handleSelectLab = (labId: string) => {
    setActiveLabId(labId)
    setActiveTab('labs')
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('path')}
              className="flex items-center gap-2 font-mono text-base font-bold tracking-tight text-zinc-100"
            >
              <img
                src="./favicon.png"
                alt="VimProf logo"
                className="h-6 w-6 rounded-md"
              />
              VimProf
            </button>

            <nav className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab('path')}
                title="⌘1"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === 'path'
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                Learning Path
              </button>
              <button
                onClick={() => setActiveTab('labs')}
                title="⌘2"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === 'labs'
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                Interactive Labs
              </button>
              <button
                onClick={() => setActiveTab('speedrun')}
                title="⌘3"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === 'speedrun'
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Timer className="h-3.5 w-3.5" />
                Speed Run
              </button>
              <button
                onClick={() => setActiveTab('sandbox')}
                title="⌘4"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === 'sandbox'
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
                Sandbox
              </button>
              <button
                onClick={() => setActiveTab('corne')}
                title="⌘5"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === 'corne'
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Keyboard className="h-3.5 w-3.5" />
                Corne DH
              </button>
              <button
                onClick={() => setActiveTab('cheatsheet')}
                title="⌘6"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === 'cheatsheet'
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Cheat Sheet
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setBackupOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
              title="Backup or reset progress"
            >
              <Database className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Data</span>
            </button>
            <button
              onClick={() => setPaletteOpen(true)}
              className="flex items-center gap-2.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quick Lookup...</span>
              <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                ⌘K
              </kbd>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {activeTab === 'path' && (
          <LearningPathView
            labs={VIM_LABS}
            progress={progress}
            onSelectLab={handleSelectLab}
          />
        )}

        {activeTab === 'labs' && (
          <LabView
            lab={activeLab}
            labs={VIM_LABS}
            labIndex={activeLabIndex + 1}
            totalLabs={VIM_LABS.length}
            completedLabs={progress.completedLabs}
            bestKeystrokes={progress.completedLabs[activeLab.id]?.bestKeystrokes}
            onComplete={markLabComplete}
            onSelectLab={handleSelectLab}
            onPrevLab={
              prevLab ? () => setActiveLabId(prevLab.id) : undefined
            }
            onNextLab={
              nextLab ? () => setActiveLabId(nextLab.id) : undefined
            }
          />
        )}

        {activeTab === 'speedrun' && <SpeedRunView labs={VIM_LABS} />}

        {activeTab === 'sandbox' && <MultiFileSandbox />}

        {activeTab === 'corne' && <CornePlaygroundView />}

        {activeTab === 'cheatsheet' && (
          <CheatSheetView
            tips={VIM_TIPS}
            bookmarkedTips={progress.bookmarkedTips}
            onToggleBookmark={toggleBookmark}
          />
        )}
      </main>

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        tips={VIM_TIPS}
        labs={VIM_LABS}
        onSelectLab={handleSelectLab}
      />

      {backupOpen && <DataBackupModal onClose={() => setBackupOpen(false)} />}
    </div>
  )
}

export default App
