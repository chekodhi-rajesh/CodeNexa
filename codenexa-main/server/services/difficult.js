import { bank } from '../challenges/bank.js'
import { PASS } from './progress.js'
// Grades the Difficult level. The code is run by the sandbox (run = async (code, inputs) => raw results); this file only compares outputs.
// Hidden tests report pass or fail and a short reason, never their input or expected output.
export const visibleCount = (n) => (n === 1 ? 1 : Math.min(2, n - 1))
const fail = (status, message) => Object.assign(new Error(message), { status })
const clean = (s) => String(s ?? '').replace(/\r\n/g, '\n').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').trim()
const tail = (s, n) => { const t = String(s ?? '').trim(); return t.length > n ? '…' + t.slice(-n) : t }
const blank = (code) => code.split('\n').every(l => !l.trim() || l.trim().startsWith('#'))
export async function gradeDifficult(day, answers, run) {
  const set = bank[day]?.difficult; if (!set?.length) throw fail(404, 'Questions for this day are not available yet.')
  return gradeProblems(set, answers, run)
}
// Grades any list of coding problems ({ tests: [[stdin, expected]] }). The course and the interview coding round both use it.
export async function gradeProblems(set, answers, run) {
  if (!Array.isArray(answers) || answers.length !== set.length || answers.some(a => typeof a !== 'string' || a.length > 10000)) throw fail(400, 'Send your code for every problem (up to 10,000 characters each).')
  const results = []
  for (let i = 0; i < set.length; i++) {
    const tests = set[i].tests, shown = visibleCount(tests.length), code = answers[i]
    const raw = blank(code) ? null : await run(code, tests.map(t => t[0]))    // nothing is run for empty code
    const rows = tests.map(([input, expected], k) => {
      const o = raw?.[k]; const ok = Boolean(o) && !o.timedOut && !o.truncated && o.exitCode === 0 && clean(o.stdout) === clean(expected)
      const reason = ok ? '' : !raw ? 'No code written' : !o ? 'No result' : o.timedOut ? 'Time limit exceeded' : o.truncated ? 'Too much output' : o.exitCode !== 0 ? 'Runtime error' : 'Wrong output'
      const row = { n: k + 1, hidden: k >= shown, passed: ok, reason }
      if (!row.hidden) Object.assign(row, { input, expected, got: tail(o?.stdout, 400), error: ok ? '' : tail(o?.stderr, 400) })
      return row
    })
    const passedTests = rows.filter(r => r.passed).length
    results.push({ correct: passedTests === rows.length, passedTests, totalTests: rows.length, tests: rows,
      why: 'Run your code with the failing test inputs and compare your output with the expected output, character by character.' })
  }
  const percent = Math.round((results.reduce((n, r) => n + r.passedTests / r.totalTests, 0) / results.length) * 100)   // partial credit for each test passed
  return { total: set.length, correct: results.filter(r => r.correct).length, percent, passMark: PASS.difficult, passed: percent >= PASS.difficult, results }
}
