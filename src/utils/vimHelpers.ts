import { StackContext, VimLab, VimTip } from '../types/vim'

/**
 * Normalizes code strings for reliable lab completion comparison:
 * - Converts CRLF to LF
 * - Trims leading and trailing whitespace on each line (so spaces vs tabs auto-indent never blocks completion)
 * - Trims leading/trailing blank lines
 */
export function normalizeCode(code: string): string {
  return code
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .trim()
}

export function isLabComplete(current: string, target: string): boolean {
  return normalizeCode(current) === normalizeCode(target)
}

/**
 * Counts Vim keystrokes in a sequence where angle-bracket tokens
 * like <Esc>, <CR>, or <C-v> count as 1 keystroke each.
 */
export function countVimKeystrokes(sequence: string): number {
  const tokens = sequence.match(
    /<(?:Esc|CR|BS|Tab|Space|[CSAM]-[^>]+)>|./g,
  )
  return tokens ? tokens.length : 0
}

/**
 * Finds the integer under or after `ch` on `lineText` and adjusts it by `delta`.
 */
export function adjustNumberInLine(
  lineText: string,
  ch: number,
  delta: number,
): { start: number; end: number; replacement: string } | null {
  const regex = /-?\d+/g
  let match: RegExpExecArray | null
  while ((match = regex.exec(lineText)) !== null) {
    const isHyphenated =
      match[0].startsWith('-') &&
      match.index > 0 &&
      /[A-Za-z0-9_]/.test(lineText[match.index - 1])
    const start = isHyphenated ? match.index + 1 : match.index
    const end = match.index + match[0].length
    const numStr = isHyphenated ? match[0].slice(1) : match[0]
    if (end > ch) {
      const nextVal = String(parseInt(numStr, 10) + delta)
      return { start, end, replacement: nextVal }
    }
  }
  return null
}

/**
 * Finds the inner or around range of the innermost JSX/HTML/Vue tag enclosing `offset`,
 * or the next tag starting at or after `offset` on the same line.
 */
export function findTagRange(
  docText: string,
  offset: number,
  inner: boolean,
): { from: number; to: number } | null {
  interface TagPair {
    openStart: number
    openEnd: number
    closeStart: number
    closeEnd: number
  }
  const stack: Array<{ name: string; openStart: number; openEnd: number }> = []
  const pairs: TagPair[] = []
  const tagRegex = /<\/?([A-Za-z][A-Za-z0-9._-]*)(\s[^<>]*?)?\/?>/g

  let match: RegExpExecArray | null
  while ((match = tagRegex.exec(docText)) !== null) {
    const full = match[0]
    const name = match[1]
    const start = match.index
    const end = start + full.length

    if (full.startsWith('</')) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].name === name) {
          const open = stack.splice(i, 1)[0]
          pairs.push({
            openStart: open.openStart,
            openEnd: open.openEnd,
            closeStart: start,
            closeEnd: end,
          })
          break
        }
      }
    } else if (!full.endsWith('/>')) {
      stack.push({ name, openStart: start, openEnd: end })
    }
  }

  let best: TagPair | null = null
  for (const p of pairs) {
    if (offset >= p.openStart && offset <= p.closeEnd) {
      if (
        !best ||
        p.closeEnd - p.openStart < best.closeEnd - best.openStart
      ) {
        best = p
      }
    }
  }

  if (!best) {
    const lineEndIdx = docText.indexOf('\n', offset)
    const lineEnd = lineEndIdx === -1 ? docText.length : lineEndIdx
    for (const p of pairs) {
      if (p.openStart >= offset && p.openStart <= lineEnd) {
        if (!best || p.openStart < best.openStart) {
          best = p
        }
      }
    }
  }

  if (!best) return null
  return inner
    ? { from: best.openEnd, to: best.closeStart }
    : { from: best.openStart, to: best.closeEnd }
}

/**
 * Resolves a Vim Ex line address ('.', '$', '0', '6', '+2', '-1')
 * to a 0-based target line index (-1 means before line 0).
 */
export function resolveExLineAddress(
  addr: string,
  currentLine: number,
  lastLine: number,
): number | null {
  const trimmed = addr.trim()
  if (trimmed === '' || trimmed === '.') return currentLine
  if (trimmed === '$') return lastLine
  if (trimmed === '0') return -1
  if (/^[+-]\d+$/.test(trimmed)) {
    const val = currentLine + parseInt(trimmed, 10)
    return Math.max(-1, Math.min(lastLine, val))
  }
  if (/^\d+$/.test(trimmed)) {
    const val = parseInt(trimmed, 10) - 1
    return Math.max(0, Math.min(lastLine, val))
  }
  return null
}

export interface SearchResults {
  tips: VimTip[]
  labs: VimLab[]
}

/**
 * Intent-based fuzzy/token search across tips and labs.
 */
export function searchTipsAndLabs(
  query: string,
  contextFilter: StackContext | 'all',
  tips: VimTip[],
  labs: VimLab[],
): SearchResults {
  const tokens = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  const filterByContext = <T extends { context: StackContext }>(items: T[]) =>
    contextFilter === 'all'
      ? items
      : items.filter((item) => item.context === contextFilter)

  const matchesTokens = (haystack: string) =>
    tokens.length === 0 || tokens.every((t) => haystack.includes(t))

  const matchedTips = filterByContext(tips).filter((tip) => {
    const haystack = [
      tip.title,
      tip.keys,
      tip.explanation,
      tip.context,
      ...tip.intentKeywords,
    ]
      .join(' ')
      .toLowerCase()
    return matchesTokens(haystack)
  })

  const matchedLabs = filterByContext(labs).filter((lab) => {
    const haystack = [lab.title, lab.objective, lab.context, lab.optimalKeys]
      .join(' ')
      .toLowerCase()
    return matchesTokens(haystack)
  })

  return { tips: matchedTips, labs: matchedLabs }
}

/**
 * Formats a VimTip as clean Markdown for copying into Amonote or any notes app.
 */
export function formatTipAsMarkdown(tip: VimTip): string {
  const lines = [
    `### ${tip.title}`,
    `- **Keys:** \`${tip.keys}\``,
    `- **Context:** ${tip.context} (Tier ${tip.tier})`,
    `- **How it works:** ${tip.explanation}`,
  ]
  if (tip.exampleBefore && tip.exampleAfter) {
    lines.push('', '```', `Before: ${tip.exampleBefore}`, `After:  ${tip.exampleAfter}`, '```')
  }
  return lines.join('\n')
}
