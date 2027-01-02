export const VIMPROF_BACKUP_KEYS = [
  'vimprof_progress_v1',
  'vimprof_corne_progress_v1',
  'vimprof_corne_custom_presets_v1',
  'vimprof_corne_active_preset_v1',
  'vimprof_speedrun_best_ms',
] as const

export function exportAllVimProfData(): string {
  const data: Record<string, string> = {}
  for (const key of VIMPROF_BACKUP_KEYS) {
    try {
      const value = localStorage.getItem(key)
      if (value !== null) {
        data[key] = value
      }
    } catch {
      // Ignore storage read errors
    }
  }
  return JSON.stringify(
    {
      format: 'vimprof-backup-v1',
      exportedAt: new Date().toISOString(),
      data,
    },
    null,
    2,
  )
}

export function parseVimProfBackup(raw: string): Record<string, string> {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('Invalid JSON backup file.')
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Unrecognized backup format.')
  }

  const record = parsed as Record<string, unknown>
  if (record.format !== 'vimprof-backup-v1' || !record.data || typeof record.data !== 'object') {
    throw new Error('Unrecognized backup format. Expected vimprof-backup-v1.')
  }

  const allowed = new Set<string>(VIMPROF_BACKUP_KEYS)
  const result: Record<string, string> = {}
  for (const [key, val] of Object.entries(record.data as Record<string, unknown>)) {
    if (allowed.has(key) && typeof val === 'string') {
      result[key] = val
    }
  }
  return result
}

export function applyVimProfBackup(data: Record<string, string>): void {
  for (const [key, val] of Object.entries(data)) {
    try {
      localStorage.setItem(key, val)
    } catch {
      // Ignore storage quota errors
    }
  }
}

export function clearAllVimProfData(): void {
  for (const key of VIMPROF_BACKUP_KEYS) {
    try {
      localStorage.removeItem(key)
    } catch {
      // Ignore storage errors
    }
  }
}
