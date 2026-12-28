export type CorneTypingMode = 'strict' | 'backspace'

export interface KeystrokeResult {
  nextTyped: string
  expectedChar: string
  isCorrect: boolean
  advanced: boolean
}

export function applyKeystroke(
  typed: string,
  promptText: string,
  pressed: string,
  mode: CorneTypingMode,
): KeystrokeResult {
  if (typed.length >= promptText.length) {
    return {
      nextTyped: typed,
      expectedChar: '',
      isCorrect: false,
      advanced: false,
    }
  }

  const expectedChar = promptText[typed.length]
  const isCorrect = pressed === expectedChar

  if (mode === 'strict') {
    return {
      nextTyped: isCorrect ? typed + pressed : typed,
      expectedChar,
      isCorrect,
      advanced: isCorrect,
    }
  }

  return {
    nextTyped: typed + pressed,
    expectedChar,
    isCorrect,
    advanced: true,
  }
}

export function applyBackspace(typed: string): string {
  return typed.length > 0 ? typed.slice(0, -1) : typed
}

export function hasUncorrectedMistake(typed: string, promptText: string): boolean {
  for (let i = 0; i < typed.length; i += 1) {
    if (typed[i] !== promptText[i]) return true
  }
  return false
}

export function isPromptComplete(typed: string, promptText: string): boolean {
  return typed === promptText
}
