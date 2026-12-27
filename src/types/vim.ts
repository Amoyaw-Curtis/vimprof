export type StackContext = 'react' | 'vue' | 'go' | 'general' | 'prose'

export type SkillTier = 1 | 2 | 3 | 4

export interface VimTip {
  id: string
  title: string
  keys: string
  intentKeywords: string[]
  context: StackContext
  tier: SkillTier
  explanation: string
  exampleBefore?: string
  exampleAfter?: string
}

export interface OptimalStep {
  keys: string
  description: string
}

export interface VimLab {
  id: string
  title: string
  tier: SkillTier
  context: StackContext
  language: 'jsx' | 'vue' | 'go' | 'markdown'
  objective: string
  starterCode: string
  targetCode: string
  par: number
  hints: string[]
  optimalKeys: string
  optimalSteps: OptimalStep[]
  optimalExplanation: string
}

export interface LabCompletion {
  bestKeystrokes: number
  completedAt: string
}

export interface UserProgress {
  completedLabs: Record<string, LabCompletion>
  bookmarkedTips: string[]
}

export const TIER_META: Record<
  SkillTier,
  { label: string; subtitle: string; color: string }
> = {
  1: {
    label: 'Module 1 · Core Motions & The Dot Formula',
    subtitle: 'Navigate lines, fix typos, join/open lines, and repeat edits with .',
    color: 'emerald',
  },
  2: {
    label: 'Module 2 · Codebase Grammar & Text Objects',
    subtitle: 'Edit JSX tags, Vue directives, Go structs, and brackets with ci/di/da',
    color: 'sky',
  },
  3: {
    label: 'Module 3 · Multi-Line Refactoring & Search',
    subtitle: 'Visual Block column edits, block replacement, and search + dot refactors',
    color: 'amber',
  },
  4: {
    label: 'Module 4 · Batch Automation & Macros',
    subtitle: 'Record macros, file-wide :%s substitutions, and :g line operations',
    color: 'purple',
  },
}

export const CONTEXT_META: Record<
  StackContext,
  { label: string; badgeClass: string }
> = {
  react: {
    label: 'React / TSX',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  vue: {
    label: 'Vue SFC',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  go: {
    label: 'Golang',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  },
  general: {
    label: 'General Code',
    badgeClass: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
  },
  prose: {
    label: 'Prose / Docs',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
}
