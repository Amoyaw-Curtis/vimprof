import { OptimalStep, VimLab } from '../types/vim'
import { countVimKeystrokes } from '../utils/vimHelpers'

function makeLab(
  lab: Omit<VimLab, 'par' | 'optimalKeys'> & { optimalSteps: OptimalStep[] },
): VimLab {
  const optimalKeys = lab.optimalSteps.map((s) => s.keys).join('')
  return {
    ...lab,
    optimalKeys,
    par: countVimKeystrokes(optimalKeys),
  }
}

const VIM_LABS_RAW: VimLab[] = [
  // === TIER 1 ===
  makeLab({
    id: 'lab-t1-react-prop-fix',
    title: 'Fix JSX Button Label (Basic Navigation)',
    tier: 1,
    context: 'react',
    language: 'jsx',
    objective:
      'Change the button text from "Submti" to "Submit" and add disabled={false} on the button.',
    starterCode: `export function SaveButton() {
  return (
    <button className="btn">
      Submti
    </button>
  )
}`,
    targetCode: `export function SaveButton() {
  return (
    <button className="btn" disabled={false}>
      Submit
    </button>
  )
}`,
    hints: [
      'Use f" twice (or f> then i) to reach the end of className="btn", then a to append disabled={false}.',
      'Move down with j, then use ciw to fix "Submti" -> "Submit".',
    ],
    optimalSteps: [
      { keys: '2j', description: 'Move down 2 lines to the <button> line' },
      { keys: 'f"', description: 'Jump to the opening quote of "btn"' },
      { keys: ';', description: 'Repeat f" to jump to the closing quote' },
      {
        keys: 'a disabled={false}<Esc>',
        description: 'Append the disabled={false} prop and return to Normal mode',
      },
      { keys: 'j', description: 'Move down to the "Submti" line' },
      {
        keys: 'ciwSubmit<Esc>',
        description: 'Change inner word "Submti" to "Submit"',
      },
    ],
    optimalExplanation:
      'Jump to the closing quote with f" + ;, append the prop, drop down a line, and use ciw to replace the typo cleanly.',
  }),
  makeLab({
    id: 'lab-t1-go-var-rename',
    title: 'Fix Go Variable & Return Value',
    tier: 1,
    context: 'go',
    language: 'go',
    objective:
      'Update port from 3000 to 8080 and return port instead of 0.',
    starterCode: `package main

func getPort() int {
	port := 3000
	return 0
}`,
    targetCode: `package main

func getPort() int {
	port := 8080
	return port
}`,
    hints: [
      'Use f3 or $ to reach 3000, then ciw to replace it with 8080 (or 5080<C-a>).',
      'Move down with j, jump to 0, and replace it with port.',
    ],
    optimalSteps: [
      { keys: '3j', description: 'Move down 3 lines to port := 3000' },
      { keys: '5080<C-a>', description: 'Increment 3000 by 5080 to 8080' },
      { keys: 'j', description: 'Move down to return 0' },
      { keys: 'f0', description: 'Jump to 0' },
      { keys: 'ciwport<Esc>', description: 'Replace 0 with port' },
    ],
    optimalExplanation:
      '5080<C-a> jumps to 3000 and increments it to 8080 in one move, then j + f0 + ciw replaces 0 with port.',
  }),

  // === TIER 2 ===
  makeLab({
    id: 'lab-t2-react-cit',
    title: 'React: Replace Inner JSX Tag & ClassName',
    tier: 2,
    context: 'react',
    language: 'jsx',
    objective:
      'Change className from "text-sm text-zinc-400" to "text-base text-emerald-400" and change the <span> text to "Connected".',
    starterCode: `export function StatusBadge() {
  return (
    <span className="text-sm text-zinc-400">Offline</span>
  )
}`,
    targetCode: `export function StatusBadge() {
  return (
    <span className="text-base text-emerald-400">Connected</span>
  )
}`,
    hints: [
      'Use ci" anywhere before the quotes on the <span> line to replace the className value.',
      'Use cit to replace "Offline" inside the <span>...</span> tag.',
    ],
    optimalSteps: [
      { keys: '2j', description: 'Move down 2 lines to the <span> line' },
      {
        keys: 'ci"text-base text-emerald-400<Esc>',
        description: 'Replace the className string inside quotes',
      },
      {
        keys: 'citConnected<Esc>',
        description: 'Replace inner <span> text with Connected',
      },
    ],
    optimalExplanation:
      'ci" jumps into the quotes automatically; cit replaces the inner tag text without touching the tags.',
  }),
  makeLab({
    id: 'lab-t2-vue-prop',
    title: 'Vue: Update v-bind Prop & Slot Text',
    tier: 2,
    context: 'vue',
    language: 'vue',
    objective:
      'Change :disabled="isLoading" to :disabled="!isValid" and change the button text to "Create Account".',
    starterCode: `<template>
  <BaseButton :disabled="isLoading">Sign Up</BaseButton>
</template>`,
    targetCode: `<template>
  <BaseButton :disabled="!isValid">Create Account</BaseButton>
</template>`,
    hints: [
      'Use ci" to replace isLoading inside the quotes.',
      'Use cit to replace Sign Up inside <BaseButton>...</BaseButton>.',
    ],
    optimalSteps: [
      { keys: 'j', description: 'Move down to <BaseButton>' },
      {
        keys: 'ci"!isValid<Esc>',
        description: 'Replace isLoading inside quotes with !isValid',
      },
      {
        keys: 'citCreate Account<Esc>',
        description: 'Replace inner button text with Create Account',
      },
    ],
    optimalExplanation:
      'Two text objects—ci" for the Vue directive expression and cit for the slot text—handle the entire edit.',
  }),
  makeLab({
    id: 'lab-t2-go-struct-tag',
    title: 'Go: Update Struct Tag & Field Type',
    tier: 2,
    context: 'go',
    language: 'go',
    objective:
      'Change `json:"id"` to `json:"user_id,omitempty"` on the ID field.',
    starterCode: `type User struct {
	ID   string ` + '`json:"id"`' + `
	Name string ` + '`json:"name"`' + `
}`,
    targetCode: `type User struct {
	ID   string ` + '`json:"user_id,omitempty"`' + `
	Name string ` + '`json:"name"`' + `
}`,
    hints: [
      'Move to the ID line and use ci` (change inside backticks) or ci" to update the JSON key.',
    ],
    optimalSteps: [
      { keys: 'j', description: 'Move down to the ID field' },
      {
        keys: 'ci"user_id,omitempty<Esc>',
        description: 'Replace the JSON tag value inside double quotes',
      },
    ],
    optimalExplanation:
      'ci" jumps straight into the double quotes inside the Go struct tag.',
  }),
  makeLab({
    id: 'lab-t2-prose-delete',
    title: 'Prose: Clean Up Wordy Sentence',
    tier: 2,
    context: 'prose',
    language: 'markdown',
    objective:
      'Delete the parenthetical "(which is actually very fast)" including its parentheses and extra space.',
    starterCode: `Vim grammar (which is actually very fast) lets you compose verbs and text objects.`,
    targetCode: `Vim grammar lets you compose verbs and text objects.`,
    hints: [
      'Jump to "(" with f(, then use da( to delete around parentheses, plus x for the extra space.',
    ],
    optimalSteps: [
      { keys: 'f(', description: 'Jump to the opening parenthesis' },
      { keys: 'da(', description: 'Delete around parentheses' },
      { keys: 'x', description: 'Delete the extra trailing space' },
    ],
    optimalExplanation:
      'f( jumps to the opening paren, da( deletes the parenthetical, and x removes the trailing space.',
  }),

  // === TIER 3 ===
  makeLab({
    id: 'lab-t3-visual-block',
    title: 'Visual Block: Export Multiple Constants',
    tier: 3,
    context: 'react',
    language: 'jsx',
    objective:
      'Prefix all three const declarations with "export " using Visual Block mode.',
    starterCode: `const API_URL = '/api/v1'
const TIMEOUT_MS = 5000
const MAX_RETRIES = 3`,
    targetCode: `export const API_URL = '/api/v1'
export const TIMEOUT_MS = 5000
export const MAX_RETRIES = 3`,
    hints: [
      'At column 0 of line 1, press Ctrl+v, then 2j to select all 3 lines.',
      'Press I (capital i), type "export ", then press Esc.',
    ],
    optimalSteps: [
      { keys: '<C-v>', description: 'Enter Visual Block mode' },
      { keys: '2j', description: 'Extend block selection down 2 lines' },
      {
        keys: 'Iexport <Esc>',
        description: 'Insert "export " at the start of every selected line',
      },
    ],
    optimalExplanation:
      'Visual Block + I inserts the exact same prefix across all selected lines simultaneously.',
  }),
  makeLab({
    id: 'lab-t3-dot-repeat',
    title: 'Dot Repeat: Rename Repeated Prop',
    tier: 3,
    context: 'vue',
    language: 'vue',
    objective:
      'Rename all 3 occurrences of "userName" to "displayName" using * and the dot (.) command.',
    starterCode: `<template>
  <Header :title="userName" />
  <Profile :name="userName" />
  <Footer :author="userName" />
</template>`,
    targetCode: `<template>
  <Header :title="displayName" />
  <Profile :name="displayName" />
  <Footer :author="displayName" />
</template>`,
    hints: [
      'Put your cursor on the first userName, press * to search for it.',
      'Run ciwdisplayName<Esc>, then press n followed by . for each remaining match.',
    ],
    optimalSteps: [
      { keys: 'j', description: 'Move down to <Header>' },
      { keys: '/userName<CR>', description: 'Search forward to userName' },
      {
        keys: 'ciwdisplayName<Esc>',
        description: 'Replace first userName with displayName',
      },
      { keys: 'n.', description: 'Jump to next match and repeat edit' },
      { keys: 'n.', description: 'Jump to third match and repeat edit' },
    ],
    optimalExplanation:
      'Combining search (n) with dot-repeat (.) is one of the fastest refactoring patterns in Vim.',
  }),

  // === TIER 4 ===
  makeLab({
    id: 'lab-t4-global-delete',
    title: 'Pro: Strip All console.log Lines',
    tier: 4,
    context: 'react',
    language: 'jsx',
    objective:
      'Remove all console.log(...) lines from the component using :g/console.log/d.',
    starterCode: `export function useCounter(initial = 0) {
  console.log('init', initial)
  const count = initial + 1
  console.log('next', count)
  return count
}`,
    targetCode: `export function useCounter(initial = 0) {
  const count = initial + 1
  return count
}`,
    hints: ['In Normal mode, type :g/console.log/d and press Enter.'],
    optimalSteps: [
      {
        keys: ':g/console.log/d<CR>',
        description: 'Delete every line matching console.log',
      },
    ],
    optimalExplanation:
      ':g/{pattern}/d deletes every line matching the pattern in a single command.',
  }),
  makeLab({
    id: 'lab-t4-substitute',
    title: 'Pro: Convert var to const with :%s',
    tier: 4,
    context: 'general',
    language: 'jsx',
    objective:
      'Replace all "var " declarations with "const " using :%s/var /const /g.',
    starterCode: `var host = 'localhost'
var port = 8080
var debug = true`,
    targetCode: `const host = 'localhost'
const port = 8080
const debug = true`,
    hints: ['Type :%s/var /const /g and press Enter.'],
    optimalSteps: [
      {
        keys: ':%s/var /const /g<CR>',
        description: 'Substitute all occurrences of "var " with "const "',
      },
    ],
    optimalExplanation:
      ':%s/old/new/g performs a file-wide regex substitution.',
  }),

  // === PRACTICAL VIM EXPANSION: TIER 1 ===
  makeLab({
    id: 'lab-t1-dot-append',
    title: 'The Vim Way: Append Commas with Dot (.)',
    tier: 1,
    context: 'general',
    language: 'jsx',
    objective:
      'Add a trailing comma to all 3 array items using A,<Esc> on the first line, then j. to repeat.',
    starterCode: `const roles = [
  'admin'
  'editor'
  'viewer'
]`,
    targetCode: `const roles = [
  'admin',
  'editor',
  'viewer',
]`,
    hints: [
      'Move down to line 2 with j, then press A,<Esc> to append a comma at the end of the line.',
      'Press j. twice to repeat the exact same append on the remaining lines.',
    ],
    optimalSteps: [
      { keys: 'j', description: "Move down to 'admin'" },
      { keys: 'A,<Esc>', description: 'Append comma at end of line and exit Insert mode' },
      { keys: 'j.', description: "Move down to 'editor' and repeat" },
      { keys: 'j.', description: "Move down to 'viewer' and repeat" },
    ],
    optimalExplanation:
      'A,<Esc> bundles moving to the end of the line and inserting a comma into one repeatable unit for the dot (.) command.',
  }),
  makeLab({
    id: 'lab-t1-replace-and-c',
    title: 'Fix Typo with r & Replace Line End with C',
    tier: 1,
    context: 'vue',
    language: 'vue',
    objective:
      'Fix "msgg" to "msg" and change the greeting text to "Hello, Vim!".',
    starterCode: `<script setup>
const msgg = 'Old placeholder text'
</script>`,
    targetCode: `<script setup>
const msg = 'Hello, Vim!'
</script>`,
    hints: [
      'Jump to the extra g with fg and delete it with x, or use r to replace a single character.',
      'Move to the quote with f\' and use C to change from the cursor to the end of the line.',
    ],
    optimalSteps: [
      { keys: 'j', description: 'Move down to const msgg' },
      { keys: 'fg', description: 'Jump to the first g in msgg' },
      { keys: 'x', description: 'Delete one g' },
      { keys: "f'", description: 'Jump to the opening single quote' },
      {
        keys: "C'Hello, Vim!'<Esc>",
        description: 'Change to end of line with C',
      },
    ],
    optimalExplanation:
      'C (capital C) is shorthand for c$, changing everything from the cursor to the end of the line.',
  }),
  makeLab({
    id: 'lab-t1-join-and-open',
    title: 'Join Split Lines with J & Open Below with o',
    tier: 1,
    context: 'go',
    language: 'go',
    objective:
      'Join the split return statement onto one line with J, and add a comment "// done" above it.',
    starterCode: `func greet() string {
	return
		"hello"
}`,
    targetCode: `func greet() string {
	// done
	return "hello"
}`,
    hints: [
      'Move to the return line and press J to join the next line onto it.',
      'Press O (capital O) to open a new line above and type // done.',
    ],
    optimalSteps: [
      { keys: 'j', description: 'Move down to return' },
      { keys: 'J', description: 'Join "hello" onto the return line' },
      { keys: 'O// done<Esc>', description: 'Open line above and insert comment' },
    ],
    optimalExplanation:
      'J joins the current line with the line below (cleaning up indentation), while O opens a new line above.',
  }),

  // === PRACTICAL VIM EXPANSION: TIER 2 ===
  makeLab({
    id: 'lab-t2-react-ci-brackets',
    title: 'React: Change Inside [ ] and { } Text Objects',
    tier: 2,
    context: 'react',
    language: 'jsx',
    objective:
      'Update the useEffect dependency array from [id] to [userId, isReady].',
    starterCode: `useEffect(() => {
  fetchUser(userId)
}, [id])`,
    targetCode: `useEffect(() => {
  fetchUser(userId)
}, [userId, isReady])`,
    hints: [
      'Move to the last line with 2j and use ci[ to replace everything inside the square brackets.',
    ],
    optimalSteps: [
      { keys: '2j', description: 'Move down to the dependency array line' },
      {
        keys: 'ci[userId, isReady<Esc>',
        description: 'Change inside square brackets',
      },
    ],
    optimalExplanation:
      'ci[ jumps to the brackets on the line and replaces their contents without touching [ or ].',
  }),
  makeLab({
    id: 'lab-t2-go-dt-ct',
    title: 'Go: Precision Delete/Change with dt and ct',
    tier: 2,
    context: 'go',
    language: 'go',
    objective:
      'Remove the unused "ctx context.Context, " parameter and rename "id int" to "userID string".',
    starterCode: `func loadUser(ctx context.Context, id int) error {
	return nil
}`,
    targetCode: `func loadUser(userID string) error {
	return nil
}`,
    hints: [
      'Jump to "(" with f( then l, and use df, (delete through comma) plus x for the space.',
      'Then use ct) to change everything up to the closing parenthesis.',
    ],
    optimalSteps: [
      { keys: 'f(', description: 'Jump to opening parenthesis' },
      { keys: 'l', description: 'Step onto ctx' },
      { keys: 'df,', description: 'Delete through the comma' },
      { keys: 'x', description: 'Delete the remaining space' },
      { keys: 'ct)userID string<Esc>', description: 'Change up to ) with userID string' },
    ],
    optimalExplanation:
      'Combining d/c with f{char} and t{char} lets you surgically edit parameter lists without counting words.',
  }),
  makeLab({
    id: 'lab-t2-transpose-lines',
    title: 'Vue: Swap Two Lines with ddp',
    tier: 2,
    context: 'vue',
    language: 'vue',
    objective:
      'Swap the order of <Footer /> and <MainContent /> so <MainContent /> comes first.',
    starterCode: `<template>
  <Header />
  <Footer />
  <MainContent />
</template>`,
    targetCode: `<template>
  <Header />
  <MainContent />
  <Footer />
</template>`,
    hints: [
      'Move to the <Footer /> line (2j) and press ddp to delete the line and paste it below <MainContent />.',
    ],
    optimalSteps: [
      { keys: '2j', description: 'Move down to <Footer />' },
      { keys: 'ddp', description: 'Delete line and put it below the next line' },
    ],
    optimalExplanation:
      'ddp is a classic Vim idiom: dd deletes the current line into the unnamed register, and p pastes it below the next line.',
  }),

  // === PRACTICAL VIM EXPANSION: TIER 3 ===
  makeLab({
    id: 'lab-t3-ragged-visual-block',
    title: 'Visual Block: Append to Ragged Lines ($A)',
    tier: 3,
    context: 'react',
    language: 'jsx',
    objective:
      'Append a semicolon ";" to the end of all 3 ragged-length statements using Visual Block mode.',
    starterCode: `const a = 1
const longName = 'hello'
const ok = true`,
    targetCode: `const a = 1;
const longName = 'hello';
const ok = true;`,
    hints: [
      'Press <C-v>2j to select all 3 lines, then $ to extend to the ragged line ends.',
      'Press A;<Esc> to append ";" at the end of every line.',
    ],
    optimalSteps: [
      { keys: '<C-v>', description: 'Enter Visual Block mode' },
      { keys: '2j', description: 'Select down 2 lines' },
      { keys: '$', description: 'Extend block selection to ragged line ends' },
      { keys: 'A;<Esc>', description: 'Append ; to all selected lines' },
    ],
    optimalExplanation:
      'In Visual Block mode, $ extends the selection to the end of each line regardless of length, and A appends at each line end.',
  }),
  makeLab({
    id: 'lab-t3-matching-brace',
    title: 'Go: Replace Block Body with di{',
    tier: 3,
    context: 'go',
    language: 'go',
    objective:
      'Replace the body of the if block with "return err" using ci{ or di{.',
    starterCode: `if err != nil {
	log.Println(err)
	os.Exit(1)
}`,
    targetCode: `if err != nil {
	return err
}`,
    hints: [
      'Jump to { with f{, then use ci{ to replace the inner block body.',
    ],
    optimalSteps: [
      { keys: 'f{', description: 'Jump to opening brace {' },
      {
        keys: 'ci{<CR>	return err<CR><Esc>',
        description: 'Replace inner block with return err',
      },
    ],
    optimalExplanation:
      'ci{ operates on the entire curly-brace block, making it effortless to replace multi-line function or if bodies.',
  }),
  makeLab({
    id: 'lab-t3-dot-formula-go',
    title: 'The Dot Formula: Rename Identifier with * and n.',
    tier: 3,
    context: 'go',
    language: 'go',
    objective:
      'Rename all 3 occurrences of "tmp" to "result" using * (or /tmp) and the Dot Formula (n.).',
    starterCode: `func calc(x int) int {
	tmp := x * 2
	tmp = tmp + 1
	return tmp
}`,
    targetCode: `func calc(x int) int {
	result := x * 2
	result = result + 1
	return result
}`,
    hints: [
      'Search for tmp with /tmp<CR>, then run ciwresult<Esc>.',
      'Press n. for each remaining occurrence.',
    ],
    optimalSteps: [
      { keys: '/tmp<CR>', description: 'Jump to first occurrence of tmp' },
      { keys: 'ciwresult<Esc>', description: 'Replace first tmp with result' },
      { keys: 'n.', description: 'Jump to next tmp and repeat' },
      { keys: 'n.', description: 'Jump to third tmp and repeat' },
      { keys: 'n.', description: 'Jump to fourth tmp and repeat' },
    ],
    optimalExplanation:
      'The Dot Formula (Practical Vim Tip 6): one keystroke to move (n), one keystroke to act (.).',
  }),

  // === PRACTICAL VIM EXPANSION: TIER 4 ===
  makeLab({
    id: 'lab-t4-macro-wrap-li',
    title: 'Macro: Wrap List Items in <li> Tags',
    tier: 4,
    context: 'vue',
    language: 'vue',
    objective:
      'Record a macro in register a to wrap each line in <li>...</li>, then replay it on the remaining lines.',
    starterCode: `Apples
Bananas
Cherries`,
    targetCode: `<li>Apples</li>
<li>Bananas</li>
<li>Cherries</li>`,
    hints: [
      'Start recording with qa, then run I<li><Esc>A</li><Esc>j, and stop with q.',
      'Replay twice with 2@a.',
    ],
    optimalSteps: [
      { keys: 'qa', description: 'Start recording macro into register a' },
      { keys: 'I<li><Esc>', description: 'Insert <li> at start of line' },
      { keys: 'A</li><Esc>', description: 'Append </li> at end of line' },
      { keys: 'j', description: 'Move down to next line' },
      { keys: 'q', description: 'Stop recording macro' },
      { keys: '2@a', description: 'Replay macro 2 times' },
    ],
    optimalExplanation:
      'Ending a macro with j positions the cursor for the next iteration so N@a processes N lines cleanly.',
  }),
  makeLab({
    id: 'lab-t4-substitute-global',
    title: 'Pro: Upgrade API Paths with :%s',
    tier: 4,
    context: 'react',
    language: 'jsx',
    objective:
      'Upgrade all /v1/ API endpoints to /v2/ across the file using :%s/v1/v2/g.',
    starterCode: `export const ENDPOINTS = {
  users: '/api/v1/users',
  posts: '/api/v1/posts',
  comments: '/api/v1/comments',
}`,
    targetCode: `export const ENDPOINTS = {
  users: '/api/v2/users',
  posts: '/api/v2/posts',
  comments: '/api/v2/comments',
}`,
    hints: ['In Normal mode, run :%s/v1/v2/g and press Enter.'],
    optimalSteps: [
      {
        keys: ':%s/v1/v2/g<CR>',
        description: 'Replace all v1 occurrences with v2 across the file',
      },
    ],
    optimalExplanation:
      ':%s/pattern/replacement/g is the fastest way to update every matching string in a file.',
  }),
  makeLab({
    id: 'lab-t4-global-strip-debug',
    title: 'Pro: Strip DEBUG Log Lines with :g',
    tier: 4,
    context: 'prose',
    language: 'markdown',
    objective:
      'Delete all lines containing "DEBUG" using :g/DEBUG/d.',
    starterCode: `INFO Server started on :8080
DEBUG Loading config from env
INFO Connected to Postgres
DEBUG Cache warmed in 12ms
WARN High memory usage`,
    targetCode: `INFO Server started on :8080
INFO Connected to Postgres
WARN High memory usage`,
    hints: ['In Normal mode, type :g/DEBUG/d and press Enter.'],
    optimalSteps: [
      {
        keys: ':g/DEBUG/d<CR>',
        description: 'Delete every line matching DEBUG',
      },
    ],
    optimalExplanation:
      ':g/{pattern}/d runs the Ex delete command on every line matching {pattern}.',
  }),
  makeLab({
    id: 'lab-t3-react-prop-refactor',
    title: 'React: Rename Prop Across Component with / and .',
    tier: 3,
    context: 'react',
    language: 'jsx',
    objective:
      'Rename all 3 occurrences of "onClick" to "onPress" using /onClick<CR>, ciwonPress<Esc>, and n.',
    starterCode: `export function ActionBar({ onClick }: Props) {
  return (
    <div>
      <button onClick={onClick}>Save</button>
    </div>
  )
}`,
    targetCode: `export function ActionBar({ onPress }: Props) {
  return (
    <div>
      <button onPress={onPress}>Save</button>
    </div>
  )
}`,
    hints: [
      'Search for onClick with /onClick<CR>, then run ciwonPress<Esc>.',
      'Press n. twice to rename the remaining two occurrences.',
    ],
    optimalSteps: [
      { keys: '/onClick<CR>', description: 'Jump to first onClick' },
      { keys: 'ciwonPress<Esc>', description: 'Replace onClick with onPress' },
      { keys: 'n.', description: 'Jump to second onClick and repeat' },
      { keys: 'n.', description: 'Jump to third onClick and repeat' },
    ],
    optimalExplanation:
      'Searching with / and repeating with n. lets you refactor props across JSX and TypeScript signatures in seconds.',
  }),
  makeLab({
    id: 'lab-t4-go-struct-macro',
    title: 'Go: Add ,omitempty to Struct Tags with Visual Block',
    tier: 4,
    context: 'go',
    language: 'go',
    objective:
      'Append ,omitempty before the closing quote of all 3 JSON struct tags.',
    starterCode: `type Profile struct {
	Bio      string ` + '`json:"bio"`' + `
	Website  string ` + '`json:"website"`' + `
	Location string ` + '`json:"location"`' + `
}`,
    targetCode: `type Profile struct {
	Bio      string ` + '`json:"bio,omitempty"`' + `
	Website  string ` + '`json:"website,omitempty"`' + `
	Location string ` + '`json:"location,omitempty"`' + `
}`,
    hints: [
      'Use :%s/"`/,omitempty"`/g<CR> for an instant file-wide struct tag update.',
    ],
    optimalSteps: [
      {
        keys: ':%s/"`/,omitempty"`/g<CR>',
        description: 'Insert ,omitempty before every closing JSON tag quote',
      },
    ],
    optimalExplanation:
      'Targeting the exact delimiter pattern "` with :%s updates all struct tags in one command.',
  }),

  // === PRACTICAL VIM PHASE 2: MODULE 1 (+4) ===
  makeLab({
    id: 'lab-m1-word-vs-word',
    title: 'WORD vs word: Replace Hyphenated Tailwind Class (ciW)',
    tier: 1,
    context: 'react',
    language: 'jsx',
    objective:
      'Replace the entire hyphenated class "bg-zinc-900/50" with "bg-emerald-500/20" using ciW.',
    starterCode: `<div className="p-4 bg-zinc-900/50 rounded-xl">`,
    targetCode: `<div className="p-4 bg-emerald-500/20 rounded-xl">`,
    hints: [
      'Jump to "bg-" with fb (or W twice), then use ciW (capital W) to replace the entire whitespace-delimited WORD.',
    ],
    optimalSteps: [
      { keys: 'fb', description: 'Jump to bg-zinc-900/50' },
      {
        keys: 'ciWbg-emerald-500/20<Esc>',
        description: 'Change inner WORD (ignoring hyphens and slashes)',
      },
    ],
    optimalExplanation:
      'ciw stops at hyphens and slashes; ciW (uppercase WORD) treats the entire Tailwind class as one unit.',
  }),
  makeLab({
    id: 'lab-m1-reverse-find',
    title: 'Reverse Find: Jump Backward with F',
    tier: 1,
    context: 'go',
    language: 'go',
    objective:
      'Jump to the end of the line and use F, to jump backward and change "int" to "string".',
    starterCode: `func createUser(id int, name string, age int) error`,
    targetCode: `func createUser(id int, name string, age string) error`,
    hints: [
      'Press $ to jump to the end, then Fi (capital F) to jump backward to the last "i" in age int, and ciwstring<Esc>.',
    ],
    optimalSteps: [
      { keys: '$', description: 'Jump to end of line' },
      { keys: 'Fi', description: 'Find backward to "int"' },
      { keys: 'ciwstring<Esc>', description: 'Replace int with string' },
    ],
    optimalExplanation:
      'F{char} searches backward on the current line—often much faster than pressing w 8 times from the start.',
  }),
  makeLab({
    id: 'lab-m1-substitute-line',
    title: 'Replace Entire Line Preserving Indent (S)',
    tier: 1,
    context: 'vue',
    language: 'vue',
    objective:
      'Replace the entire <h1> line with "<h2>Welcome Back</h2>" using S.',
    starterCode: `<template>
  <h1>Old Deprecated Heading</h1>
</template>`,
    targetCode: `<template>
  <h2>Welcome Back</h2>
</template>`,
    hints: [
      'Move down with j, then press S (capital S) to clear the line while keeping indentation.',
    ],
    optimalSteps: [
      { keys: 'j', description: 'Move down to <h1>' },
      {
        keys: 'S<h2>Welcome Back</h2><Esc>',
        description: 'Substitute entire line while preserving indent',
      },
    ],
    optimalExplanation:
      'S (or cc) clears the whole line and drops you into Insert mode at the existing indentation level.',
  }),
  makeLab({
    id: 'lab-m1-replace-mode',
    title: 'Overwrite Version in Place with Replace Mode (R)',
    tier: 1,
    context: 'go',
    language: 'go',
    objective:
      'Overwrite "1.0.0" with "2.4.1" in place using Replace mode (R).',
    starterCode: `const Version = "1.0.0"`,
    targetCode: `const Version = "2.4.1"`,
    hints: [
      'Jump to 1 with f1, press R (capital R), type 2.4.1, then press <Esc>.',
    ],
    optimalSteps: [
      { keys: 'f1', description: 'Jump to 1' },
      { keys: 'R2.4.1<Esc>', description: 'Overwrite characters in Replace mode' },
    ],
    optimalExplanation:
      'Replace mode (R) overwrites existing characters one-for-one without shifting the rest of the line.',
  }),

  // === PRACTICAL VIM PHASE 2: MODULE 2 (+5) ===
  makeLab({
    id: 'lab-m2-paragraph-delete',
    title: 'Delete Entire Function Block with dip',
    tier: 2,
    context: 'go',
    language: 'go',
    objective:
      'Delete the entire deprecated helper() function (separated by blank lines) using dip.',
    starterCode: `func main() {
	run()
}

func helper() {
	// deprecated
}

func run() {}`,
    targetCode: `func main() {
	run()
}

func run() {}`,
    hints: [
      'Move down to func helper() with 4j, then press dip (delete inner paragraph).',
    ],
    optimalSteps: [
      { keys: '4j', description: 'Move into helper() block' },
      { keys: 'dip', description: 'Delete inner paragraph' },
      { keys: 'dd', description: 'Remove extra blank line' },
    ],
    optimalExplanation:
      'dip/cip/yip treat blank-line-separated blocks of code as paragraphs, letting you move or delete whole functions.',
  }),
  makeLab({
    id: 'lab-m2-paragraph-yank',
    title: 'Duplicate Code Block with yip and p',
    tier: 2,
    context: 'react',
    language: 'jsx',
    objective:
      'Duplicate the entire Card component block below itself using yip, }, and p.',
    starterCode: `<Card>
  <h3>Title</h3>
</Card>`,
    targetCode: `<Card>
  <h3>Title</h3>
</Card>
<Card>
  <h3>Title</h3>
</Card>`,
    hints: [
      'Press yip to yank the whole block, } to jump to the end, and p to paste below.',
    ],
    optimalSteps: [
      { keys: 'yip', description: 'Yank inner paragraph' },
      { keys: '}', description: 'Jump to end of block' },
      { keys: 'p', description: 'Paste block below' },
    ],
    optimalExplanation:
      'yip + } + p duplicates a multi-line JSX block without entering Visual mode.',
  }),
  makeLab({
    id: 'lab-m2-around-vs-inner',
    title: 'Delete Entire Element with dat (Around Tag)',
    tier: 2,
    context: 'vue',
    language: 'vue',
    objective:
      'Delete the entire <span class="badge">New</span> element (including its tags) using dat.',
    starterCode: `<template>
  <h1>Dashboard<span class="badge">New</span></h1>
</template>`,
    targetCode: `<template>
  <h1>Dashboard</h1>
</template>`,
    hints: [
      'Move to <span with j then f< (or fs), then press dat (delete around tag).',
    ],
    optimalSteps: [
      { keys: 'j', description: 'Move to <h1> line' },
      { keys: 'fs', description: 'Jump to <span' },
      { keys: 'dat', description: 'Delete around tag (opening + body + closing)' },
    ],
    optimalExplanation:
      'cit/dit operate inside tags; cat/dat include the opening and closing tags themselves.',
  }),
  makeLab({
    id: 'lab-m2-change-around-quote',
    title: 'Replace String Prop with JSX Expression (ca")',
    tier: 2,
    context: 'react',
    language: 'jsx',
    objective:
      'Replace "guest" (including the double quotes) with {user.name} using ca".',
    starterCode: `<Avatar name="guest" />`,
    targetCode: `<Avatar name={user.name} />`,
    hints: [
      'Use ca" (change around double quotes) to remove the quotes too, then type {user.name}.',
    ],
    optimalSteps: [
      {
        keys: 'ca"{user.name}<Esc>',
        description: 'Change around quotes to {user.name}',
      },
    ],
    optimalExplanation:
      'ca" deletes both quotes and their contents, ideal for converting a static string prop into a JSX {expression}.',
  }),
  makeLab({
    id: 'lab-m2-matching-paren-delete',
    title: 'Delete Balanced Parentheses with d%',
    tier: 2,
    context: 'go',
    language: 'go',
    objective:
      'Delete the entire parenthesized "(a + b)" expression using f( and d%.',
    starterCode: `total := (a + b) + c`,
    targetCode: `total :=  + c`,
    hints: [
      'Jump to ( with f(, then press d% to delete through the matching ).',
    ],
    optimalSteps: [
      { keys: 'f(', description: 'Jump to opening parenthesis' },
      { keys: 'd%', description: 'Delete through matching closing parenthesis' },
    ],
    optimalExplanation:
      '% jumps to the matching bracket; pairing it with an operator (d%, c%, y%) operates on the entire balanced pair.',
  }),

  // === PRACTICAL VIM PHASE 2: MODULE 3 (+6) ===
  makeLab({
    id: 'lab-m3-visual-block-change',
    title: 'Visual Block: Change Column of Types (c)',
    tier: 3,
    context: 'go',
    language: 'go',
    objective:
      'Change all 3 occurrences of "int32" to "int64" in one shot using Visual Block mode.',
    starterCode: `type Metrics struct {
	Hits   int32
	Misses int32
	Errors int32
}`,
    targetCode: `type Metrics struct {
	Hits   int64
	Misses int64
	Errors int64
}`,
    hints: [
      'Move to "3" on the Hits line, press <C-v>2j, then c64<Esc>.',
    ],
    optimalSteps: [
      { keys: 'j', description: 'Move to Hits line' },
      { keys: 'f3', description: 'Jump to 3 in int32' },
      { keys: '<C-v>', description: 'Enter Visual Block mode' },
      { keys: '2j', description: 'Select down 2 lines' },
      { keys: 'c64<Esc>', description: 'Change selected column to 64' },
    ],
    optimalExplanation:
      'Visual Block + c lets you replace aligned columns across multiple lines simultaneously.',
  }),
  makeLab({
    id: 'lab-m3-visual-block-replace',
    title: 'Visual Block: Replace Single Column with r',
    tier: 3,
    context: 'react',
    language: 'jsx',
    objective:
      'Flip all three "0" values to "1" using Visual Block mode + r1.',
    starterCode: `const flags = [
  0,
  0,
  0,
]`,
    targetCode: `const flags = [
  1,
  1,
  1,
]`,
    hints: [
      'Move to the first 0 (j then ^), press <C-v>2j, then press r1.',
    ],
    optimalSteps: [
      { keys: 'j^', description: 'Move to first 0' },
      { keys: '<C-v>2j', description: 'Block-select all three 0s' },
      { keys: 'r1', description: 'Replace all selected characters with 1' },
    ],
    optimalExplanation:
      'r{char} in Visual Block mode replaces every character in the block without even entering Insert mode.',
  }),
  makeLab({
    id: 'lab-m3-yank-register-0',
    title: 'Registers: Preserve Yank with "0P After Delete',
    tier: 3,
    context: 'react',
    language: 'jsx',
    objective:
      'Yank "PrimaryButton", delete "OldButton" with diw, and paste "PrimaryButton" using "0P.',
    starterCode: `// Use PrimaryButton
export const Btn = OldButton`,
    targetCode: `// Use PrimaryButton
export const Btn = PrimaryButton`,
    hints: [
      'Jump to PrimaryButton, yank with yiw. Move to OldButton, delete with diw, then paste with "0P.',
    ],
    optimalSteps: [
      { keys: 'fP', description: 'Jump to PrimaryButton' },
      { keys: 'yiw', description: 'Yank PrimaryButton into register 0' },
      { keys: 'jfO', description: 'Move down to OldButton' },
      { keys: 'diw', description: 'Delete OldButton (overwrites unnamed register, not 0)' },
      { keys: '"0P', description: 'Paste PrimaryButton from yank register 0' },
    ],
    optimalExplanation:
      'Register 0 always holds your most recent yank, even after subsequent deletes overwrite the unnamed register.',
  }),
  makeLab({
    id: 'lab-m3-black-hole-delete',
    title: 'Registers: Black-Hole Delete ("_di")',
    tier: 3,
    context: 'vue',
    language: 'vue',
    objective:
      'Yank "primary", delete "legacy" into the black-hole register ("_di"), and paste "primary" with P.',
    starterCode: `<Badge type="primary" />
<Badge type="legacy" />`,
    targetCode: `<Badge type="primary" />
<Badge type="primary" />`,
    hints: [
      'Run yi" on line 1, move down with j, run "_di" (black-hole delete), then press P.',
    ],
    optimalSteps: [
      { keys: 'yi"', description: 'Yank primary' },
      { keys: 'j', description: 'Move to line 2' },
      { keys: '"_di"', description: 'Delete legacy into black-hole register' },
      { keys: 'P', description: 'Paste primary from unnamed register' },
    ],
    optimalExplanation:
      'Deleting into "_ (the black-hole register) discards the deleted text so your unnamed register stays intact.',
  }),
  makeLab({
    id: 'lab-m3-visual-replace-register',
    title: 'Visual Replace: Swap Word with yiw + viwp',
    tier: 3,
    context: 'go',
    language: 'go',
    objective:
      'Yank "ctx" on line 1 and replace "nil" on line 2 using viwp.',
    starterCode: `func handle(ctx context.Context) {
	doWork(nil)
}`,
    targetCode: `func handle(ctx context.Context) {
	doWork(ctx)
}`,
    hints: [
      'Jump to ctx (fc), run yiw. Move down to nil (jfn), then run viwp.',
    ],
    optimalSteps: [
      { keys: 'fc', description: 'Jump to ctx' },
      { keys: 'yiw', description: 'Yank ctx' },
      { keys: 'jfn', description: 'Move down to nil' },
      { keys: 'viwp', description: 'Visually select nil and paste ctx over it' },
    ],
    optimalExplanation:
      'viwp selects a word and replaces it with your yanked text in one fluid motion.',
  }),
  makeLab({
    id: 'lab-m3-ex-range-delete',
    title: 'Ex Range: Delete Lines 2–4 with :2,4d',
    tier: 3,
    context: 'react',
    language: 'jsx',
    objective:
      'Delete lines 2 through 4 in a single Ex command using :2,4d.',
    starterCode: `const a = 1
// dead code 1
// dead code 2
// dead code 3
const b = 2`,
    targetCode: `const a = 1
const b = 2`,
    hints: ['In Normal mode, type :2,4d and press Enter.'],
    optimalSteps: [
      { keys: ':2,4d<CR>', description: 'Delete lines 2 to 4 via Ex range' },
    ],
    optimalExplanation:
      'Ex ranges (:{start},{end}d) let you delete, copy (:t), or move (:m) exact line ranges without moving your cursor.',
  }),

  // === PRACTICAL VIM PHASE 2: MODULE 4 (+5) ===
  makeLab({
    id: 'lab-m4-macro-increment-list',
    title: 'Macro: Auto-Number a List with yyp + <C-a>',
    tier: 4,
    context: 'prose',
    language: 'markdown',
    objective:
      'Duplicate "1. Step" and increment the number to create steps 1, 2, and 3 using a macro.',
    starterCode: `1. Step`,
    targetCode: `1. Step
2. Step
3. Step`,
    hints: [
      'Record qa, then yyp<C-a>, then q. Replay once with @a.',
    ],
    optimalSteps: [
      { keys: 'qa', description: 'Start recording macro a' },
      { keys: 'yyp', description: 'Duplicate current line below' },
      { keys: '<C-a>', description: 'Increment the number on the new line' },
      { keys: 'q', description: 'Stop recording' },
      { keys: '@a', description: 'Replay macro once to create 3. Step' },
    ],
    optimalExplanation:
      'Combining yyp with <C-a> inside a macro lets you generate numbered lists of any length.',
  }),
  makeLab({
    id: 'lab-m4-substitute-capture-swap',
    title: 'Regex Submatches: Swap Function Arguments',
    tier: 4,
    context: 'go',
    language: 'go',
    objective:
      'Swap the two arguments in all 3 calls from (b, a) to (a, b) using :%s capture groups.',
    starterCode: `add(b, a)
sub(b, a)
mul(b, a)`,
    targetCode: `add(a, b)
sub(a, b)
mul(a, b)`,
    hints: [
      'Run :%s/(\\(\\w\\+\\), \\(\\w\\+\\))/(\\2, \\1)/g and press Enter.',
    ],
    optimalSteps: [
      {
        keys: ':%s/(\\(\\w\\+\\), \\(\\w\\+\\))/(\\2, \\1)/g<CR>',
        description: 'Capture both arguments and swap them with \\2, \\1',
      },
    ],
    optimalExplanation:
      'Capture groups \\(...\\) paired with \\1 and \\2 backreferences let you reorder arguments across an entire file.',
  }),
  makeLab({
    id: 'lab-m4-global-inverse-v',
    title: 'Inverse Global: Keep Only ERROR Lines (:v)',
    tier: 4,
    context: 'prose',
    language: 'markdown',
    objective:
      'Delete all lines that do NOT contain "ERROR" using :v/ERROR/d.',
    starterCode: `INFO Booting service
ERROR Database timeout
WARN Retrying connection
ERROR Auth failed`,
    targetCode: `ERROR Database timeout
ERROR Auth failed`,
    hints: ['In Normal mode, type :v/ERROR/d and press Enter.'],
    optimalSteps: [
      {
        keys: ':v/ERROR/d<CR>',
        description: 'Delete every line NOT matching ERROR',
      },
    ],
    optimalExplanation:
      ':v/{pattern}/d is the inverse of :g—ideal for isolating errors in logs or filtering data.',
  }),
  makeLab({
    id: 'lab-m4-substitute-reuse-search',
    title: 'Reuse Last Search in Substitute (:%s//new/g)',
    tier: 4,
    context: 'react',
    language: 'jsx',
    objective:
      'Search for "legacyApi" with /legacyApi<CR>, then replace all occurrences with "modernApi" using :%s//modernApi/g.',
    starterCode: `import { legacyApi } from './api'
export const data = legacyApi()`,
    targetCode: `import { modernApi } from './api'
export const data = modernApi()`,
    hints: [
      'Press /legacyApi<CR>, then run :%s//modernApi/g<CR> (empty pattern reuses last search).',
    ],
    optimalSteps: [
      { keys: '/legacyApi<CR>', description: 'Search for legacyApi' },
      {
        keys: ':%s//modernApi/g<CR>',
        description: 'Substitute last search pattern with modernApi',
      },
    ],
    optimalExplanation:
      'Leaving the search part empty in :%s//replacement/g reuses your last search pattern—great for complex regexes.',
  }),
  makeLab({
    id: 'lab-m4-macro-normalize-go',
    title: 'Macro: Comment Out Block with Normalized Cursor',
    tier: 4,
    context: 'go',
    language: 'go',
    objective:
      'Record a macro that normalizes to column 0 (0), inserts "// ", and moves down (j), then replay 2@a.',
    starterCode: `fmt.Println("a")
fmt.Println("b")
fmt.Println("c")`,
    targetCode: `// fmt.Println("a")
// fmt.Println("b")
// fmt.Println("c")`,
    hints: [
      'Run qa0i// <Esc>jq, then replay with 2@a.',
    ],
    optimalSteps: [
      { keys: 'qa', description: 'Start recording macro a' },
      { keys: '0i// <Esc>', description: 'Normalize to col 0 and insert // ' },
      { keys: 'j', description: 'Move down to next line' },
      { keys: 'q', description: 'Stop recording' },
      { keys: '2@a', description: 'Replay macro 2 times' },
    ],
    optimalExplanation:
      'Practical Vim Tip 66 (Normalize, Strike, Abort): always start macros with a normalizing motion like 0 or ^.',
  }),
]

export const VIM_LABS: VimLab[] = [...VIM_LABS_RAW].sort(
  (a, b) => a.tier - b.tier,
)
