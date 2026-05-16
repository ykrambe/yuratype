import { describe, it, expect } from 'vitest'
import { SENTENCES, getRandomSentence } from './sentences'

describe('sentences', () => {
  it('SENTENCES has 8 entries', () => {
    expect(SENTENCES).toHaveLength(8)
  })

  it('getRandomSentence returns a non-empty string from the pool', () => {
    const sentence = getRandomSentence()
    expect(typeof sentence).toBe('string')
    expect(sentence.length).toBeGreaterThan(0)
    expect(SENTENCES).toContain(sentence)
  })

  it('getRandomSentence can return different sentences across calls', () => {
    const results = new Set(Array.from({ length: 50 }, () => getRandomSentence()))
    expect(results.size).toBeGreaterThan(1)
  })
})
