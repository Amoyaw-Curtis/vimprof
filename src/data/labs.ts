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

export const VIM_LABS: VimLab[] = [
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
]
