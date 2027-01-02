import { describe, expect, it } from 'vitest'
import { parseVimProfBackup, VIMPROF_BACKUP_KEYS } from './dataBackup'

describe('dataBackup utilities', () => {
  it('parses valid vimprof-backup-v1 payloads and filters unknown keys', () => {
    const payload = JSON.stringify({
      format: 'vimprof-backup-v1',
      exportedAt: '2027-01-02T00:00:00.000Z',
      data: {
        [VIMPROF_BACKUP_KEYS[0]]: '{"completedLabs":{},"bookmarkedTips":[]}',
        unknown_key: 'should-be-ignored',
        [VIMPROF_BACKUP_KEYS[4]]: 12345, // non-string ignored
      },
    })

    const parsed = parseVimProfBackup(payload)
    expect(Object.keys(parsed)).toEqual([VIMPROF_BACKUP_KEYS[0]])
  })

  it('throws descriptive errors on invalid JSON or wrong format', () => {
    expect(() => parseVimProfBackup('{bad-json')).toThrow(/Invalid JSON/i)
    expect(() => parseVimProfBackup('{"format":"other","data":{}}')).toThrow(
      /Unrecognized backup format/i,
    )
  })
})
