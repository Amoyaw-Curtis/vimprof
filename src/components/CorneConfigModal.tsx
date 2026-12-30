import { ChangeEvent, useState } from 'react'
import { Download, FileUp, Pencil, Plus, Trash2, Upload, X } from 'lucide-react'
import { CornePreset } from '../data/corneKeymap'
import { exportCornePresetJson, parseCorneConfigImport } from '../utils/corneConfig'

interface CorneConfigModalProps {
  builtInPresets: CornePreset[]
  customPresets: CornePreset[]
  activePresetId: string
  onClose: () => void
  onSelectPreset: (id: string, enterEditMode?: boolean) => void
  onCreatePreset: (name: string, templateId: string) => void
  onImportPreset: (preset: CornePreset) => void
  onDeletePreset: (id: string) => void
}

function downloadJsonFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function CorneConfigModal({
  builtInPresets,
  customPresets,
  activePresetId,
  onClose,
  onSelectPreset,
  onCreatePreset,
  onImportPreset,
  onDeletePreset,
}: CorneConfigModalProps) {
  const [tab, setTab] = useState<'manage' | 'import'>('manage')
  const [newName, setNewName] = useState('')
  const [templateId, setTemplateId] = useState(builtInPresets[0]?.id ?? 'current')

  const [importName, setImportName] = useState('')
  const [importRaw, setImportRaw] = useState('')
  const [importError, setImportError] = useState<string | null>(null)
  const [importWarnings, setImportWarnings] = useState<string[]>([])

  const allTemplates = [...builtInPresets, ...customPresets]

  const handleCreate = () => {
    const trimmed = newName.trim() || `Custom Corne ${customPresets.length + 1}`
    onCreatePreset(trimmed, templateId)
    setNewName('')
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImportError(null)
    setImportWarnings([])
    if (!importName.trim()) {
      setImportName(file.name.replace(/\.(vil|json)$/i, ''))
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportRaw(reader.result)
      }
    }
    reader.readAsText(file)
  }

  const handleImport = () => {
    setImportError(null)
    setImportWarnings([])
    try {
      const { preset, warnings } = parseCorneConfigImport(importRaw, importName)
      setImportWarnings(warnings)
      onImportPreset(preset)
      onClose()
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to parse config.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-zinc-700 bg-zinc-900 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <h2 className="text-base font-semibold text-zinc-100">
              Custom Corne v4 Configs
            </h2>
            <p className="text-xs text-zinc-400">
              Create your own keymap, edit individual keys, or import a Vial (.vil) / JSON config.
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

        <div className="mb-4 flex gap-2 border-b border-zinc-800 pb-3">
          <button
            onClick={() => setTab('manage')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === 'manage'
                ? 'bg-emerald-400 font-semibold text-zinc-950'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            Manage / Create
          </button>
          <button
            onClick={() => setTab('import')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === 'import'
                ? 'bg-emerald-400 font-semibold text-zinc-950'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            <Upload className="h-3.5 w-3.5" />
            Import (.vil / .json)
          </button>
        </div>

        {tab === 'manage' ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3.5">
              <div className="mb-2 text-xs font-semibold text-zinc-200">
                Create New Custom Config
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Config name (e.g. My QWERTY Corne)"
                  className="min-w-[200px] flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
                />
                <select
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                  className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 focus:border-emerald-400 focus:outline-none"
                >
                  {allTemplates.map((t) => (
                    <option key={t.id} value={t.id}>
                      From: {t.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleCreate}
                  className="flex items-center gap-1 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create &amp; Edit
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-zinc-300">
                Saved Custom Configs ({customPresets.length})
              </div>
              {customPresets.length === 0 ? (
                <div className="rounded-lg border border-dashed border-zinc-800 p-5 text-center text-xs text-zinc-500">
                  No custom configs yet. Create one above or import a Vial <code>.vil</code> file.
                </div>
              ) : (
                <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                  {customPresets.map((preset) => {
                    const isActive = preset.id === activePresetId
                    return (
                      <div
                        key={preset.id}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 ${
                          isActive
                            ? 'border-emerald-500/50 bg-emerald-500/10'
                            : 'border-zinc-800 bg-zinc-950/50'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold text-zinc-100">
                            {preset.name}
                          </div>
                          <div className="text-[11px] text-zinc-400">
                            {preset.description}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              onSelectPreset(preset.id, false)
                              onClose()
                            }}
                            className="rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-zinc-700"
                          >
                            Use
                          </button>
                          <button
                            onClick={() => {
                              onSelectPreset(preset.id, true)
                              onClose()
                            }}
                            className="flex items-center gap-1 rounded-md border border-violet-500/40 bg-violet-500/15 px-2.5 py-1 text-[11px] font-medium text-violet-200 hover:bg-violet-500/25"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit Keys
                          </button>
                          <button
                            onClick={() => {
                              const slug = preset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                              downloadJsonFile(`${slug || 'corne'}.corne.json`, exportCornePresetJson(preset))
                            }}
                            className="rounded-md border border-zinc-700 bg-zinc-800 p-1.5 text-zinc-300 hover:bg-zinc-700"
                            title="Export JSON"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => onDeletePreset(preset.id)}
                            className="rounded-md border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700">
                <FileUp className="h-3.5 w-3.5" />
                Choose .vil or .json file
                <input
                  type="file"
                  accept=".vil,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={importName}
                onChange={(e) => setImportName(e.target.value)}
                placeholder="Config name (optional)"
                className="min-w-[180px] flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <textarea
              value={importRaw}
              onChange={(e) => setImportRaw(e.target.value)}
              rows={8}
              placeholder="Or paste Vial (.vil) JSON or VimProf exported JSON here..."
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 font-mono text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
            />

            {importError && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                {importError}
              </div>
            )}

            {importWarnings.length > 0 && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs text-amber-200">
                {importWarnings.join(' ')}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                onClick={onClose}
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-700"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                disabled={!importRaw.trim()}
                className="rounded-lg bg-emerald-400 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-300 disabled:opacity-40"
              >
                Import Config
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
