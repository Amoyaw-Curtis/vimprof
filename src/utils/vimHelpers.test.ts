import { describe, expect, it } from 'vitest'
import { VIM_LABS } from '../data/labs'
import { VIM_TIPS } from '../data/tips'
import {
  adjustNumberInLine,
  countVimKeystrokes,
  findTagRange,
  formatTipAsMarkdown,
  isLabComplete,
  normalizeCode,
  resolveExLineAddress,
  searchTipsAndLabs,
} from './vimHelpers'

describe('normalizeCode & isLabComplete', () => {
  it('normalizes CRLF and trailing whitespace', () => {
    expect(normalizeCode('const a = 1  \r\nconst b = 2\t\n\n')).toBe(
      'const a = 1\nconst b = 2',
    )
  })

  it('matches target code ignoring trailing spaces and newline style', () => {
    expect(isLabComplete('const x = 1  \r\n', 'const x = 1\n')).toBe(true)
    expect(isLabComplete('const x = 2', 'const x = 1')).toBe(false)
  })

  it('matches target code when indentation differs between tabs and spaces', () => {
    expect(
      isLabComplete(
        'func greet() string {\n  // done\n  return "hello"\n}',
        'func greet() string {\n\t// done\n\treturn "hello"\n}',
      ),
    ).toBe(true)
  })
})

describe('searchTipsAndLabs', () => {
  it('matches intent keywords across tips', () => {
    const res = searchTipsAndLabs('jsx tag', 'react', VIM_TIPS, VIM_LABS)
    expect(res.tips.some((t) => t.id === 'tip-react-cit')).toBe(true)
    expect(res.tips.every((t) => t.context === 'react')).toBe(true)
  })

  it('matches go struct tag tips', () => {
    const res = searchTipsAndLabs('struct tag', 'go', VIM_TIPS, VIM_LABS)
    expect(res.tips.some((t) => t.id === 'tip-go-struct-tag')).toBe(true)
  })
})

describe('formatTipAsMarkdown', () => {
  it('formats a tip cleanly for Amonote', () => {
    const md = formatTipAsMarkdown(VIM_TIPS[0])
    expect(md).toContain(`### ${VIM_TIPS[0].title}`)
    expect(md).toContain(VIM_TIPS[0].keys)
  })
})

describe('countVimKeystrokes', () => {
  it('counts angle-bracket tokens as 1 keystroke each', () => {
    expect(countVimKeystrokes('<C-v>2jIexport <Esc>')).toBe(12)
    expect(countVimKeystrokes('f(da(x')).toBe(6)
    expect(countVimKeystrokes('jS<h2>Welcome Back<Esc>')).toBe(19)
  })
})

describe('adjustNumberInLine', () => {
  it('increments port := 3000 by 5080 to 8080', () => {
    const res = adjustNumberInLine('\tport := 3000', 0, 5080)
    expect(res).toEqual({ start: 9, end: 13, replacement: '8080' })
  })

  it('decrements negative and positive numbers', () => {
    expect(adjustNumberInLine('count = 10', 8, -3)).toEqual({
      start: 8,
      end: 10,
      replacement: '7',
    })
  })

  it('does not treat hyphen in bg-zinc-900/50 as a negative sign', () => {
    expect(adjustNumberInLine('bg-zinc-900/50', 0, 1)).toEqual({
      start: 8,
      end: 11,
      replacement: '901',
    })
  })
})

describe('findTagRange', () => {
  const sample = '<div className="box"><span className="text-sm">Offline</span></div>'

  it('finds inner tag range when cursor is inside opening tag attribute', () => {
    const offset = sample.indexOf('text-sm')
    const range = findTagRange(sample, offset, true)
    expect(range).not.toBeNull()
    expect(sample.slice(range!.from, range!.to)).toBe('Offline')
  })

  it('finds around tag range when cursor is inside tag body', () => {
    const offset = sample.indexOf('Offline')
    const range = findTagRange(sample, offset, false)
    expect(range).not.toBeNull()
    expect(sample.slice(range!.from, range!.to)).toBe(
      '<span className="text-sm">Offline</span>',
    )
  })
})

describe('resolveExLineAddress', () => {
  it('resolves ., $, 0, line numbers, and relative offsets', () => {
    expect(resolveExLineAddress('.', 3, 10)).toBe(3)
    expect(resolveExLineAddress('$', 3, 10)).toBe(10)
    expect(resolveExLineAddress('0', 3, 10)).toBe(-1)
    expect(resolveExLineAddress('6', 3, 10)).toBe(5)
    expect(resolveExLineAddress('+2', 3, 10)).toBe(5)
    expect(resolveExLineAddress('-1', 3, 10)).toBe(2)
  })
})
