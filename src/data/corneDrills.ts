export type CorneDrillStage = 1 | 2 | 3 | 4 | 5 | 6 | 7

export interface CorneDrill {
  id: string
  stage: CorneDrillStage
  title: string
  subtitle: string
  focus: string
  prompts: string[]
}

export const CORNE_DRILLS: CorneDrill[] = [
  {
    id: 'stage-1-homerow',
    stage: 1,
    title: 'Stage 1 · Home Row Alphas',
    subtitle: 'a r s t g  ·  m n e i o',
    focus: 'Build Colemak-DH home-row muscle memory with common coding words.',
    prompts: [
      'return state error string args int main store item range',
      'get set sort start reset store rate stream string',
      'name root mean note meta item timer engine ratio',
    ],
  },
  {
    id: 'stage-2-toprow',
    stage: 2,
    title: 'Stage 2 · Top Row Expansion',
    subtitle: 'q w f p b  ·  j l u y ;',
    focus: 'Integrate high-frequency top-row keys (f, p, l, u, y) into identifiers.',
    prompts: [
      'func type props query value false import export let for',
      'user profile payload filter flush loop pull apply',
      'require reply result status update layout style;',
    ],
  },
  {
    id: 'stage-3-bottomrow',
    stage: 3,
    title: 'Stage 3 · Full Colemak-DH',
    subtitle: 'z x c d v  ·  k h , . /',
    focus: 'Complete lowercase programming vocabulary across all three alpha rows.',
    prompts: [
      'const async await class switch break fetch index check default',
      'ctx.json, data.value, next.path, prev.key, void/null',
      'docker build, check diff, commit hash, branch, merge',
    ],
  },
  {
    id: 'stage-4-shift',
    stage: 4,
    title: 'Stage 4 · Bilateral Home-Row Shift',
    subtitle: 'T (LSft)  ↔  N (RSft)',
    focus: 'Practice opposite-hand Shift for CamelCase, PascalCase, and constants.',
    prompts: [
      'useState useEffect HttpClient UserProfile handleClick',
      'isLoading ErrNotFound MaxRetries ApiResponse AuthToken',
      'ReactNode QueryClient GoContext VimMode CorneLayout',
    ],
  },
  {
    id: 'stage-5-symbols',
    stage: 5,
    title: 'Stage 5 · Symbols & Brackets (L2 & L3)',
    subtitle: '{} [] () => := != === && ||',
    focus: 'Master Layer 2 (Symbols) and Layer 3 (Numbers & Brackets) thumb chords.',
    prompts: [
      '{} [] () => := != === && ||',
      'map[string]int { id: 42, ok: true }',
      'a ? b : c | x & y ^ z ~ 0 1 2 3 4 5 6 7 8 9',
    ],
  },
  {
    id: 'stage-6-code',
    stage: 6,
    title: 'Stage 6 · Real Code Snippets',
    subtitle: 'React · Go · TypeScript',
    focus: 'Type realistic single-line code combining alphas, CamelCase, numbers, and symbols.',
    prompts: [
      'const [count, setCount] = useState<number>(0);',
      'if err != nil { return fmt.Errorf("failed: %w", err) }',
      'const items = list.filter((x) => x.id !== 0);',
    ],
  },
  {
    id: 'stage-7-vim',
    stage: 7,
    title: 'Stage 7 · Vim Motions on Colemak-DH',
    subtitle: 'ciw di" ci{ :%s/old/new/g',
    focus: 'Rewire Vim operator + text-object muscle memory for Colemak-DH.',
    prompts: [
      'ciw di" ci{ da[ f(ci( dt; yiw gg=G',
      ':%s/const/let/g :wqa! /return zz',
      'viw~ daw c$ 0d$ >i{ <a( =ap',
    ],
  },
]
