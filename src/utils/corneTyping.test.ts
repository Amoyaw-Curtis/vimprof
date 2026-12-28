import { describe, expect, it } from 'vitest'
import {
  applyBackspace,
  applyKeystroke,
  hasUncorrectedMistake,
  isPromptComplete,
} from './corneTyping'

describe('corneTyping', () => {
  it('blocks cursor advance on wrong key in strict mode', () => {
    const wrong = applyKeystroke('', 'abc', 'x', 'strict')
    expect(wrong).toEqual({
      nextTyped: '',
      expectedChar: 'a',
      isCorrect: false,
      advanced: false,
    })

    const right = applyKeystroke('', 'abc', 'a', 'strict')
    expect(right).toEqual({
      nextTyped: 'a',
      expectedChar: 'a',
      isCorrect: true,
      advanced: true,
    })
  })

  it('records mistakes in backspace mode and requires backspace to complete', () => {
    const r1 = applyKeystroke('', 'ab', 'x', 'backspace')
    expect(r1.nextTyped).toBe('x')
    expect(r1.isCorrect).toBe(false)
    expect(r1.advanced).toBe(true)
    expect(hasUncorrectedMistake(r1.nextTyped, 'ab')).toBe(true)

    const r2 = applyKeystroke(r1.nextTyped, 'ab', 'b', 'backspace')
    expect(r2.nextTyped).toBe('xb')
    expect(isPromptComplete(r2.nextTyped, 'ab')).toBe(false)

    // Buffer full with mistake: further printable keys are ignored
    const r3 = applyKeystroke(r2.nextTyped, 'ab', 'c', 'backspace')
    expect(r3.expectedChar).toBe('')
    expect(r3.nextTyped).toBe('xb')

    // Backspace removes characters until mistake is cleared
    const afterBksp1 = applyBackspace(r2.nextTyped)
    expect(afterBksp1).toBe('x')
    const afterBksp2 = applyBackspace(afterBksp1)
    expect(afterBksp2).toBe('')
    expect(hasUncorrectedMistake(afterBksp2, 'ab')).toBe(false)

    // Typing exact characters completes prompt
    const c1 = applyKeystroke(afterBksp2, 'ab', 'a', 'backspace')
    const c2 = applyKeystroke(c1.nextTyped, 'ab', 'b', 'backspace')
    expect(isPromptComplete(c2.nextTyped, 'ab')).toBe(true)
  })
})
