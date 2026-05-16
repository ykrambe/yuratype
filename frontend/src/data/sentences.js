export const SENTENCES = [
  'the quick brown fox jumps over the lazy dog',
  'practice makes perfect',
  'typing speed improves with daily practice',
  'a journey of a thousand miles begins with a single step',
  'the sun rises in the east and sets in the west',
  'hard work and dedication lead to success',
  'keep it simple and focus on what matters',
  'every great developer you know got there by solving problems',
]

export function getRandomSentence() {
  return SENTENCES[Math.floor(Math.random() * SENTENCES.length)]
}
