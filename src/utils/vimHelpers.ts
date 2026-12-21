import { StackContext, VimLab, VimTip } from '../types/vim'

/**
 * Normalizes code strings for reliable lab completion comparison:
 * - Converts CRLF to LF
 * - Trims trailing whitespace on each line
 * - Trims leading/trailing blank lines
 */
export function normalizeCode(code: string): string {
  return code
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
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
  const tokens = sequence.match(/<[^>]+>|./g)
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
    const start = match.index
    const end = start + match[0].length
    if (end > ch) {
      const nextVal = String(parseInt(match[0], 10) + delta)
      return { start, end, replacement: nextVal }
    }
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
