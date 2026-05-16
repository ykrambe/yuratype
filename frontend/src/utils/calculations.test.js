import { describe, it, expect } from 'vitest'
import { computeResults, buildChars } from './calculations'

describe('buildChars', () => {
  it('marks all chars as pending when nothing typed', () => {
    const chars = buildChars('hello', '')
    expect(chars).toHaveLength(5)
    expect(chars.every(c => c.status === 'pending')).toBe(true)
    expect(chars[0].char).toBe('h')
  })

  it('marks correctly typed chars as correct', () => {
    const chars = buildChars('hello', 'hel')
    expect(chars[0].status).toBe('correct')
    expect(chars[1].status).toBe('correct')
    expect(chars[2].status).toBe('correct')
    expect(chars[3].status).toBe('pending')
    expect(chars[4].status).toBe('pending')
  })

  it('marks wrong chars as incorrect', () => {
    const chars = buildChars('hello', 'hxllo')
    expect(chars[1].status).toBe('incorrect')
    expect(chars[0].status).toBe('correct')
  })
})

describe('computeResults', () => {
  it('calculates 100% accuracy when all chars are correct', () => {
    const result = computeResults('hello', 'hello', 30000)
    expect(result.accuracy).toBe(100)
  })

  it('calculates accuracy with errors (4 correct out of 5)', () => {
    // typed 'hxllo' — position 1 is wrong, rest match
    const result = computeResults('hello', 'hxllo', 30000)
    expect(result.accuracy).toBe(80)
  })

  it('calculates WPM: 5 chars correct in 60s = 1 WPM', () => {
    const result = computeResults('hello', 'hello', 60000)
    expect(result.wpm).toBe(1) // (5/5) / 1 = 1
  })

  it('calculates WPM: 10 chars correct in 30s = 4 WPM', () => {
    // 10 correct chars / 5 = 2 "words", in 0.5 minutes = 4 WPM
    const result = computeResults('helloworld', 'helloworld', 30000)
    expect(result.wpm).toBe(4)
  })

  it('calculates CPM: 5 chars correct in 30s = 10 CPM', () => {
    const result = computeResults('hello', 'hello', 30000)
    expect(result.cpm).toBe(10)
  })

  it('rounds time to 1 decimal place', () => {
    const result = computeResults('hello', 'hello', 5500)
    expect(result.timeSeconds).toBe(5.5)
  })

  it('rounds time to 1 decimal — truncates, does not round up unexpectedly', () => {
    const result = computeResults('hello', 'hello', 5550)
    expect(result.timeSeconds).toBe(5.6)
  })
})
