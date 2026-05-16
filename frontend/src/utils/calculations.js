export function buildChars(sentence, typed) {
  return sentence.split('').map((char, i) => ({
    char,
    status: i >= typed.length
      ? 'pending'
      : typed[i] === char ? 'correct' : 'incorrect',
  }))
}

export function computeResults(sentence, typed, elapsedMs) {
  const correctChars = typed.split('').filter((ch, i) => ch === sentence[i]).length
  const minutes = elapsedMs / 60000
  return {
    wpm: Math.round((correctChars / 5) / minutes),
    cpm: Math.round(correctChars / minutes),
    accuracy: typed.length === 0 ? 0 : Math.round((correctChars / typed.length) * 100),
    timeSeconds: Math.round((elapsedMs / 1000) * 10) / 10,
  }
}
