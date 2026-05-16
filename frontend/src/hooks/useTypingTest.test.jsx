import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useTypingTest } from './useTypingTest'
import * as sentencesModule from '../data/sentences'

beforeEach(() => {
  vi.spyOn(sentencesModule, 'getRandomSentence').mockReturnValue('hello world')
  vi.stubGlobal('requestAnimationFrame', vi.fn().mockReturnValue(1))
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useTypingTest', () => {
  it('starts in idle status with empty typed string', () => {
    const { result } = renderHook(() => useTypingTest())
    expect(result.current.status).toBe('idle')
    expect(result.current.typed).toBe('')
    expect(result.current.results).toBeNull()
    expect(result.current.elapsedMs).toBe(0)
  })

  it('exposes the sentence from getRandomSentence', () => {
    const { result } = renderHook(() => useTypingTest())
    expect(result.current.sentence).toBe('hello world')
  })

  it('transitions to typing on first character input', () => {
    const { result } = renderHook(() => useTypingTest())
    act(() => result.current.handleInput('h'))
    expect(result.current.status).toBe('typing')
    expect(result.current.typed).toBe('h')
  })

  it('stays in typing status on subsequent input', () => {
    const { result } = renderHook(() => useTypingTest())
    act(() => result.current.handleInput('h'))
    act(() => result.current.handleInput('he'))
    expect(result.current.status).toBe('typing')
  })

  it('transitions to finished when full sentence is typed', () => {
    const { result } = renderHook(() => useTypingTest())
    act(() => result.current.handleInput('hello world'))
    expect(result.current.status).toBe('finished')
  })

  it('populates results when finished', () => {
    const { result } = renderHook(() => useTypingTest())
    act(() => result.current.handleInput('hello world'))
    expect(result.current.results).not.toBeNull()
    expect(result.current.results).toHaveProperty('wpm')
    expect(result.current.results).toHaveProperty('cpm')
    expect(result.current.results).toHaveProperty('accuracy')
    expect(result.current.results).toHaveProperty('timeSeconds')
  })

  it('caps input at sentence length', () => {
    const { result } = renderHook(() => useTypingTest())
    act(() => result.current.handleInput('hello world extra chars'))
    expect(result.current.typed).toBe('hello world')
  })

  it('reset returns to idle with empty typed and null results', () => {
    const { result } = renderHook(() => useTypingTest())
    act(() => result.current.handleInput('hello world'))
    act(() => result.current.reset())
    expect(result.current.status).toBe('idle')
    expect(result.current.typed).toBe('')
    expect(result.current.results).toBeNull()
    expect(result.current.elapsedMs).toBe(0)
  })

  it('buildChars returns correct status array', () => {
    const { result } = renderHook(() => useTypingTest())
    act(() => result.current.handleInput('he'))
    const chars = result.current.chars
    expect(chars[0].status).toBe('correct')  // 'h' matches
    expect(chars[1].status).toBe('correct')  // 'e' matches
    expect(chars[2].status).toBe('pending')  // 'l' not yet typed
  })
})
