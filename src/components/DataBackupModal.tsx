import { ChangeEvent, useState } from 'react'
import { Download, RotateCcw, Upload, X } from 'lucide-react'
import {
  applyVimProfBackup,
  clearAllVimProfData,
  exportAllVimProfData,
  parseVimProfBackup,
} from '../utils/dataBackup'

interface DataBackupModalProps {
  onClose: () => void
}

export function DataBackupModal({ onClose }: DataBackupModalProps) {
  const [error, setError] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const handleExport = () => {
    const content = exportAllVimProfData()
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'vimprof-backup.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)
    const reader = new FileReader()
    reader.onload = () => {
      try {
        if (typeof reader.result !== 'string') {
          throw new Error('Could not read file.')
        }
        const parsed = parseVimProfBackup(reader.result)
        applyVimProfBackup(parsed)
        window.location.reload()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to import backup.')
      }
    }
    reader.readAsText(file)
  }

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true)
      return
    }
    clearAllVimProfData()
    window.location.reload()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-zinc-700 bg-zinc-900 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <h2 className="text-base font-semibold text-zinc-100">Progress &amp; Data</h2>
            <p className="text-xs text-zinc-400">
              Back up, restore, or reset your Labs, Speed Run, and Corne progress.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleExport}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-400 px-3 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
          >
            <Download className="h-4 w-4" />
            Export Backup (.json)
          </button>

          <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-700">
            <Upload className="h-4 w-4" />
            Import Backup (.json)
            <input
              type="file"
              accept=".json"
              onChange={handleImportFile}
              className="hidden"
            />
          </label>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="border-t border-zinc-800 pt-3">
            <button
              onClick={handleReset}
              className={`flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                confirmReset
                  ? 'border-rose-500 bg-rose-500 text-white hover:bg-rose-400'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {confirmReset ? 'Click again to confirm Reset All' : 'Reset All Progress'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
