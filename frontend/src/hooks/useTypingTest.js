import { useState, useCallback, useRef, useEffect } from 'react'
import { getRandomSentence } from '../data/sentences'
import { buildChars, computeResults } from '../utils/calculations'

export function useTypingTest() {
  const [status, setStatus] = useState('idle')
  const [sentence, setSentence] = useState(() => getRandomSentence())
  const [typed, setTyped] = useState('')
  const [elapsedMs, setElapsedMs] = useState(0)
  const [results, setResults] = useState(null)

  const startTimeRef = useRef(null)
  const rafRef = useRef(null)

  const tick = useCallback(() => {
    if (startTimeRef.current !== null) {
      setElapsedMs(Date.now() - startTimeRef.current)
      rafRef.current = requestAnimationFrame(tick)
    }
  }, [])

  const handleInput = useCallback((newValue) => {
    const capped = newValue.slice(0, sentence.length)

    if (status === 'idle' && capped.length > 0) {
      startTimeRef.current = Date.now()
      setStatus('typing')
      rafRef.current = requestAnimationFrame(tick)
    }

    setTyped(capped)

    if (capped.length === sentence.length && status !== 'finished') {
      const elapsed = Date.now() - startTimeRef.current
      startTimeRef.current = null
      cancelAnimationFrame(rafRef.current)
      setElapsedMs(elapsed)
      setResults(computeResults(sentence, capped, elapsed))
      setStatus('finished')
    }
  }, [status, sentence, tick])

  const reset = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    startTimeRef.current = null
    setStatus('idle')
    setSentence(getRandomSentence())
    setTyped('')
    setElapsedMs(0)
    setResults(null)
  }, [])

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  return {
    status,
    sentence,
    chars: buildChars(sentence, typed),
    typed,
    elapsedMs,
    results,
    handleInput,
    reset,
  }
}
