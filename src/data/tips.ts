import { VimTip } from '../types/vim'

export const VIM_TIPS: VimTip[] = [
  // === TIER 1: SURVIVAL ===
  {
    id: 'tip-word-jumps',
    title: 'Jump by Word (Forward / Back / End)',
    keys: 'w / b / e',
    intentKeywords: ['move', 'word', 'jump', 'navigate', 'fast'],
    context: 'general',
    tier: 1,
    explanation:
      'Use w to jump to the start of the next word, b to jump back, and e to land on the end of the current/next word. Prefix with a count like 3w.',
  },
  {
    id: 'tip-find-char',
    title: 'Jump to Character on Current Line',
    keys: 'f<char> / t<char> / ;',
    intentKeywords: ['find', 'character', 'line', 'jump', 'equals', 'quote'],
    context: 'general',
    tier: 1,
    explanation:
      'f{char} lands ON the next {char}; t{char} lands right BEFORE it. Press ; to repeat forward or , to repeat backward.',
    exampleBefore: 'const [count, setCount] = useState(0)',
    exampleAfter: 'f= jumps straight to =',
  },
  {
    id: 'tip-open-line',
    title: 'Insert New Line Above or Below',
    keys: 'o / O',
    intentKeywords: ['new line', 'insert', 'below', 'above', 'enter'],
    context: 'general',
    tier: 1,
    explanation:
      'o opens a new line below the cursor and enters Insert mode; O opens a new line above.',
  },
  {
    id: 'tip-undo-redo',
    title: 'Undo and Redo',
    keys: 'u / Ctrl+r',
    intentKeywords: ['undo', 'redo', 'mistake', 'revert'],
    context: 'general',
    tier: 1,
    explanation:
      'u undoes the last change in Normal mode; Ctrl+r redoes it.',
  },
  {
    id: 'tip-line-ends',
    title: 'Jump to First Non-Blank or End of Line',
    keys: '^ / $ / 0',
    intentKeywords: ['start', 'end', 'line', 'beginning', 'home'],
    context: 'general',
    tier: 1,
    explanation:
      '^ jumps to the first non-whitespace character on the line, 0 to column 0, and $ to the end of the line.',
  },

  // === TIER 2: VIM GRAMMAR ===
  {
    id: 'tip-ciw',
    title: 'Change Inner Word (Anywhere Inside)',
    keys: 'ciw',
    intentKeywords: ['rename', 'change', 'word', 'replace', 'variable'],
    context: 'general',
    tier: 2,
    explanation:
      'Replaces the entire word under the cursor regardless of where the cursor sits inside it, and drops you into Insert mode.',
    exampleBefore: 'const userNa|me = "amo"',
    exampleAfter: 'ciw -> const | = "amo"',
  },
  {
    id: 'tip-react-cit',
    title: 'Change Inside JSX Tag',
    keys: 'cit',
    intentKeywords: ['react', 'jsx', 'tag', 'inner', 'text', 'children', 'component'],
    context: 'react',
    tier: 2,
    explanation:
      'Deletes everything between the opening and closing JSX tags (e.g., <Button>...</Button>) and enters Insert mode.',
    exampleBefore: '<Button variant="primary">Save Changes</Button>',
    exampleAfter: 'cit -> <Button variant="primary">|</Button>',
  },
  {
    id: 'tip-react-dit',
    title: 'Delete Inside JSX Tag',
    keys: 'dit',
    intentKeywords: ['react', 'jsx', 'delete', 'inside', 'tag', 'empty'],
    context: 'react',
    tier: 2,
    explanation:
      'Deletes the inner children of a JSX/HTML tag while keeping the opening and closing tags intact.',
  },
  {
    id: 'tip-react-vat',
    title: 'Select Entire JSX Element (Around Tag)',
    keys: 'vat / dat',
    intentKeywords: ['react', 'jsx', 'select', 'delete', 'around', 'tag', 'element'],
    context: 'react',
    tier: 2,
    explanation:
      'vat visually selects the opening tag, children, and closing tag. dat deletes the whole JSX element.',
  },
  {
    id: 'tip-react-ci-quote',
    title: 'Change JSX Prop String Value',
    keys: 'ci"',
    intentKeywords: ['react', 'prop', 'attribute', 'string', 'quotes', 'className'],
    context: 'react',
    tier: 2,
    explanation:
      'Works even if your cursor is before the opening quote on the same line—jumps forward to "..." and replaces its contents.',
    exampleBefore: '<div className="p-4 bg-zinc-900">',
    exampleAfter: 'ci" -> <div className="|">',
  },
  {
    id: 'tip-react-ci-brace',
    title: 'Change Inside JSX Expression Braces',
    keys: 'ci{',
    intentKeywords: ['react', 'jsx', 'braces', 'expression', 'prop', 'curly'],
    context: 'react',
    tier: 2,
    explanation:
      'Replaces the expression inside { ... } in JSX props or blocks.',
    exampleBefore: '<Modal isOpen={isModalOpen && hasAccess}>',
    exampleAfter: 'ci{ -> <Modal isOpen={|}>',
  },
  {
    id: 'tip-vue-cit',
    title: 'Change Inside Vue Template Tag',
    keys: 'cit',
    intentKeywords: ['vue', 'template', 'tag', 'inner', 'slot'],
    context: 'vue',
    tier: 2,
    explanation:
      'Quickly replace text or slot content inside any <template>, <div>, or custom Vue component tag.',
  },
  {
    id: 'tip-vue-prop',
    title: 'Edit Vue v-bind / :prop Value',
    keys: 'ci"',
    intentKeywords: ['vue', 'v-bind', 'prop', 'directive', 'v-if', 'v-for'],
    context: 'vue',
    tier: 2,
    explanation:
      'In Vue templates, expressions live inside quotes (:items="filteredList"). ci" clears and edits them in two keystrokes.',
  },
  {
    id: 'tip-go-struct-tag',
    title: 'Change Go Struct Tag (Backticks)',
    keys: 'ci`',
    intentKeywords: ['go', 'golang', 'struct', 'tag', 'json', 'backtick'],
    context: 'go',
    tier: 2,
    explanation:
      'In Go structs, json/db tags are wrapped in backticks. ci` replaces the entire struct tag cleanly.',
    exampleBefore: 'UserID string `json:"user_id"`',
    exampleAfter: 'ci` -> UserID string `|`',
  },
  {
    id: 'tip-go-parens',
    title: 'Change Function Arguments or Return Tuple',
    keys: 'ci(',
    intentKeywords: ['go', 'function', 'args', 'parameters', 'parens', 'return'],
    context: 'go',
    tier: 2,
    explanation:
      'Replaces everything inside (...)—ideal for Go function signatures and multi-value returns.',
  },
  {
    id: 'tip-prose-gqip',
    title: 'Reflow / Wrap Paragraph to Textwidth',
    keys: 'gqip',
    intentKeywords: ['prose', 'markdown', 'wrap', 'paragraph', 'format', 'reflow'],
    context: 'prose',
    tier: 2,
    explanation:
      'gq formats text, and ip targets the inner paragraph. Great for cleaning up long Markdown or comment blocks.',
  },
  {
    id: 'tip-prose-sentences',
    title: 'Jump by Sentence or Paragraph',
    keys: '( / ) / { / }',
    intentKeywords: ['prose', 'sentence', 'paragraph', 'markdown', 'navigate'],
    context: 'prose',
    tier: 2,
    explanation:
      '( and ) jump backward/forward by sentence; { and } jump backward/forward by blank-line-separated paragraph.',
  },

  // === TIER 3: SPEED & PRECISION ===
  {
    id: 'tip-star-search',
    title: 'Search Word Under Cursor',
    keys: '* / #',
    intentKeywords: ['search', 'find', 'symbol', 'variable', 'next', 'occurrences'],
    context: 'general',
    tier: 3,
    explanation:
      '* searches forward for the exact word under the cursor; # searches backward. Press n / N to cycle.',
  },
  {
    id: 'tip-jump-list',
    title: 'Navigate Jump List (Back / Forward)',
    keys: 'Ctrl+o / Ctrl+i',
    intentKeywords: ['jump', 'back', 'forward', 'history', 'definition'],
    context: 'general',
    tier: 3,
    explanation:
      'After jumping to a definition, searching, or using G/gg, Ctrl+o jumps back to where you came from and Ctrl+i goes forward.',
  },
  {
    id: 'tip-visual-block',
    title: 'Visual Block Column Editing',
    keys: 'Ctrl+v -> I<text> -> Esc',
    intentKeywords: ['column', 'multi-cursor', 'block', 'comment', 'align', 'prefix'],
    context: 'general',
    tier: 3,
    explanation:
      'Select a vertical column with Ctrl+v + j/k, press I (capital i) to type at the start of every selected line, then Esc to apply to all lines.',
  },
  {
    id: 'tip-marks',
    title: 'Set and Jump to Marks',
    keys: 'ma / `a / \'a',
    intentKeywords: ['mark', 'bookmark', 'jump', 'section', 'vue', 'script'],
    context: 'vue',
    tier: 3,
    explanation:
      'Press ma to bookmark a spot (e.g. <script setup>), then `a to jump back to exact line/column or \'a for line start.',
  },
  {
    id: 'tip-vue-section-jump',
    title: 'Jump Between Vue SFC Sections',
    keys: '/^<script  or  /^<template',
    intentKeywords: ['vue', 'sfc', 'script', 'template', 'style', 'section'],
    context: 'vue',
    tier: 3,
    explanation:
      'In large Vue Single File Components, /^<sc or /^<te jumps straight to the top-level <script> or <template> block.',
  },
  {
    id: 'tip-go-func-jump',
    title: 'Jump Between Go Functions',
    keys: ']m / [m  or  /^func',
    intentKeywords: ['go', 'function', 'method', 'jump', 'next', 'previous'],
    context: 'go',
    tier: 3,
    explanation:
      ']m and [m jump between methods/functions in many Vim setups; /^func + n reliably jumps to every Go function declaration.',
  },
  {
    id: 'tip-dot-repeat',
    title: 'Repeat Last Change with Dot',
    keys: '.',
    intentKeywords: ['repeat', 'dot', 'again', 'refactor', 'fast'],
    context: 'general',
    tier: 3,
    explanation:
      'The . command repeats your last edit (e.g., ciwNewName<Esc>). Combine with n (next search match) for rapid n . n . refactoring.',
  },

  // === TIER 4: PRO POWER ===
  {
    id: 'tip-macro-record',
    title: 'Record and Replay a Macro',
    keys: 'qq ... q  then  @q / @@',
    intentKeywords: ['macro', 'record', 'automate', 'repeat', 'struct', 'batch'],
    context: 'general',
    tier: 4,
    explanation:
      'qq starts recording into register q, q stops recording, @q replays it, and @@ repeats the last macro. Prefix with a count like 5@q.',
  },
  {
    id: 'tip-go-macro-json',
    title: 'Macro: Add JSON Tags to Go Struct Fields',
    keys: 'qq A `json:"<Esc>BywA"`<Esc>j0q',
    intentKeywords: ['go', 'macro', 'struct', 'json', 'tag', 'automate'],
    context: 'go',
    tier: 4,
    explanation:
      'Record once on the first struct field, then run @q or 5@q to tag an entire Go struct in seconds.',
  },
  {
    id: 'tip-substitute-visual',
    title: 'Find & Replace in Visual Selection',
    keys: 'V ... :s/old/new/g',
    intentKeywords: ['replace', 'substitute', 'regex', 'rename', 'selection'],
    context: 'general',
    tier: 4,
    explanation:
      'Select lines with V, type : (Vim auto-fills :\'<,\'>), then s/old/new/g to replace only within that block.',
  },
  {
    id: 'tip-global-delete',
    title: 'Delete All Lines Matching a Pattern',
    keys: ':g/console.log/d',
    intentKeywords: ['delete', 'lines', 'global', 'console.log', 'clean', 'react'],
    context: 'react',
    tier: 4,
    explanation:
      ':g/pattern/d runs d on every line matching pattern. Use :v/pattern/d to delete lines that do NOT match.',
  },
  {
    id: 'tip-registers-paste',
    title: 'Paste from Yank Register (Avoid Overwrite)',
    keys: '"0p',
    intentKeywords: ['register', 'paste', 'yank', 'overwrite', 'clipboard'],
    context: 'general',
    tier: 4,
    explanation:
      'Deleting text overwrites the unnamed register, but register 0 always holds your last yank. Use "0p to paste what you yanked.',
  },

  // === PRACTICAL VIM EXPANSION ===
  {
    id: 'tip-dot-formula-practical',
    title: 'The Dot Formula (One Motion, One Action)',
    keys: 'n .  /  j .',
    intentKeywords: ['dot', 'repeat', 'formula', 'practical vim', 'refactor'],
    context: 'general',
    tier: 1,
    explanation:
      'Structure edits so a single motion (like n or j) moves to the next target and a single . repeats the entire change.',
  },
  {
    id: 'tip-replace-char-mode',
    title: 'Overwrite Single Char or Enter Replace Mode',
    keys: 'r<char> / R',
    intentKeywords: ['replace', 'overwrite', 'typo', 'single', 'character'],
    context: 'general',
    tier: 1,
    explanation:
      'r{char} replaces the character under the cursor without leaving Normal mode. R enters Replace mode to overwrite text continuously.',
  },
  {
    id: 'tip-insert-delete-word-line',
    title: 'Delete Word or Line Without Leaving Insert Mode',
    keys: '<C-w> / <C-u>',
    intentKeywords: ['insert', 'delete', 'word', 'backspace', 'undo', 'typo'],
    context: 'general',
    tier: 1,
    explanation:
      'In Insert mode, Ctrl+w deletes the previous word and Ctrl+u deletes back to the start of the line.',
  },
  {
    id: 'tip-insert-paste-register',
    title: 'Paste from a Register Inside Insert Mode',
    keys: '<C-r>0 / <C-r>"',
    intentKeywords: ['insert', 'paste', 'register', 'yank', 'clipboard'],
    context: 'general',
    tier: 2,
    explanation:
      'While in Insert mode, press Ctrl+r followed by a register name (like 0 or ") to insert its contents directly.',
  },
  {
    id: 'tip-transpose-ddp',
    title: 'Swap Two Adjacent Lines',
    keys: 'ddp',
    intentKeywords: ['swap', 'transpose', 'lines', 'reorder', 'move'],
    context: 'general',
    tier: 2,
    explanation:
      'dd deletes the current line and p pastes it below the next line, effectively swapping two adjacent lines.',
  },
  {
    id: 'tip-join-lines',
    title: 'Join Line Below onto Current Line',
    keys: 'J / gJ',
    intentKeywords: ['join', 'merge', 'lines', 'combine'],
    context: 'general',
    tier: 2,
    explanation:
      'J joins the next line onto the current line with a single space; gJ joins without inserting a space.',
  },
  {
    id: 'tip-change-to-eol',
    title: 'Change or Delete to End of Line',
    keys: 'C / D',
    intentKeywords: ['change', 'delete', 'end', 'line', 'truncate'],
    context: 'general',
    tier: 2,
    explanation:
      'C is shorthand for c$ (change to end of line) and D is shorthand for d$ (delete to end of line).',
  },
  {
    id: 'tip-display-lines',
    title: 'Move by Wrapped Display Lines',
    keys: 'gj / gk',
    intentKeywords: ['wrap', 'display', 'prose', 'markdown', 'line', 'move'],
    context: 'prose',
    tier: 2,
    explanation:
      'In long wrapped paragraphs, j/k jump by real newline. Prefix with g (gj, gk) to move visually one wrapped line at a time.',
  },
  {
    id: 'tip-matching-brackets',
    title: 'Jump Between Matching Brackets & Braces',
    keys: '%',
    intentKeywords: ['bracket', 'brace', 'paren', 'match', 'jump', 'block'],
    context: 'go',
    tier: 3,
    explanation:
      'Press % on (, ), [, ], {, or } to jump to its matching pair. Combine with operators like d% to delete an entire block.',
  },
  {
    id: 'tip-visual-block-ragged',
    title: 'Append to Ragged Lines in Visual Block',
    keys: '<C-v> ... $ A',
    intentKeywords: ['visual', 'block', 'ragged', 'append', 'semicolon', 'comma'],
    context: 'react',
    tier: 3,
    explanation:
      'Select lines with Ctrl+v, press $ to extend to each line’s ragged end, then A to append text to all lines at once.',
  },
  {
    id: 'tip-change-list',
    title: 'Jump Through Your Recent Edit Locations',
    keys: 'g; / g,',
    intentKeywords: ['change', 'list', 'edit', 'back', 'history', 'jump'],
    context: 'general',
    tier: 3,
    explanation:
      'g; jumps backward through the change list (places you edited); g, jumps forward.',
  },
  {
    id: 'tip-visual-reselect',
    title: 'Reselect Last Visual Selection',
    keys: 'gv',
    intentKeywords: ['visual', 'reselect', 'repeat', 'selection', 'indent'],
    context: 'general',
    tier: 3,
    explanation:
      'gv restores the exact previous Visual selection—handy after indenting with > or <.',
  },
  {
    id: 'tip-black-hole-register',
    title: 'Delete Without Overwriting Your Yank',
    keys: '"_d / "_c',
    intentKeywords: ['black hole', 'register', 'delete', 'preserve', 'yank'],
    context: 'general',
    tier: 4,
    explanation:
      'The "_ black-hole register discards deleted text so your unnamed register stays intact for pasting.',
  },
  {
    id: 'tip-substitute-confirm',
    title: 'Interactive Find & Replace with Confirmation',
    keys: ':%s/old/new/gc',
    intentKeywords: ['substitute', 'confirm', 'replace', 'interactive', 'regex'],
    context: 'general',
    tier: 4,
    explanation:
      'Adding the c flag prompts y/n/a/q for each match so you can safely eyeball every replacement.',
  },
  {
    id: 'tip-global-inverse',
    title: 'Delete Lines NOT Matching a Pattern',
    keys: ':v/pattern/d',
    intentKeywords: ['global', 'inverse', 'filter', 'keep', 'delete', 'logs'],
    context: 'prose',
    tier: 4,
    explanation:
      ':v/pattern/d (inverse of :g) deletes every line that does NOT match pattern—great for filtering logs.',
  },
  {
    id: 'tip-ex-copy-move',
    title: 'Duplicate or Move Lines by Line Number',
    keys: ':t. / :m$',
    intentKeywords: ['copy', 'move', 'duplicate', 'line', 'ex', 'command'],
    context: 'general',
    tier: 4,
    explanation:
      ':t. duplicates the current line below itself; :m$ moves the current line to the end of the file.',
  },
]
