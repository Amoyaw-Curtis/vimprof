import { useCallback, useState } from 'react'
import { UserProgress } from '../types/vim'

const STORAGE_KEY = 'vimprof_progress_v1'

const DEFAULT_PROGRESS: UserProgress = {
  completedLabs: {},
  bookmarkedTips: [],
}

function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PROGRESS
    const parsed = JSON.parse(raw) as Partial<UserProgress>
    return {
      completedLabs: parsed.completedLabs ?? {},
      bookmarkedTips: Array.isArray(parsed.bookmarkedTips)
        ? parsed.bookmarkedTips
        : [],
    }
  } catch {
    return DEFAULT_PROGRESS
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress())

  const persist = useCallback((next: UserProgress) => {
    setProgress(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage quota errors
    }
  }, [])

  const markLabComplete = useCallback(
    (labId: string, keystrokes: number) => {
      const existing = progress.completedLabs[labId]
      const bestKeystrokes = existing
        ? Math.min(existing.bestKeystrokes, keystrokes)
        : keystrokes
      persist({
        ...progress,
        completedLabs: {
          ...progress.completedLabs,
          [labId]: {
            bestKeystrokes,
            completedAt: new Date().toISOString(),
          },
        },
      })
    },
    [progress, persist],
  )

  const toggleBookmark = useCallback(
    (tipId: string) => {
      const exists = progress.bookmarkedTips.includes(tipId)
      const bookmarkedTips = exists
        ? progress.bookmarkedTips.filter((id) => id !== tipId)
        : [...progress.bookmarkedTips, tipId]
      persist({ ...progress, bookmarkedTips })
    },
    [progress, persist],
  )

  const resetProgress = useCallback(() => {
    persist(DEFAULT_PROGRESS)
  }, [persist])

  return {
    progress,
    markLabComplete,
    toggleBookmark,
    resetProgress,
  }
}
