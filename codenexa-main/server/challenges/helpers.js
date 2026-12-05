// Shared builders for question banks: E = Easy, M = Medium, D = Difficult (see bank.js for the field meanings).
export const E = (q, code, c, a, why) => ({ q, code, c, a, why })
export const M = (t, pre, a, v, why) => ({ t, pre, a, v, why })
export const D = (title, prompt, tests, ref) => ({ title, prompt, starter: '# Write your code below\n', tests, ref })
