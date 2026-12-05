import test from 'node:test'
import assert from 'node:assert/strict'
import { bank } from '../challenges/bank.js'
import { publicView, grade, norm } from '../services/challenges.js'
test('every Day 1–7 has Easy, Medium and Difficult content with valid answer indexes', () => {
  for (let d = 1; d <= 7; d++) for (const l of ['easy', 'medium', 'difficult']) assert.ok(bank[d][l].length >= 1, `day ${d} ${l}`)
  for (const d of Object.values(bank)) for (const q of d.easy) assert.ok(q.a >= 0 && q.a < q.c.length && new Set(q.c).size === q.c.length)
})
test('every Day 1–45 meets minimum question counts (easy >= 6, medium >= 4, difficult >= 3)', () => {
  for (let d = 1; d <= 45; d++) {
    assert.ok(bank[d].easy.length >= 6, `day ${d} easy=${bank[d].easy.length}`)
    assert.ok(bank[d].medium.length >= 4, `day ${d} medium=${bank[d].medium.length}`)
    assert.ok(bank[d].difficult.length >= 3, `day ${d} difficult=${bank[d].difficult.length}`)
  }
})
test('public view never leaks answers, explanations or reference code', () => {
  for (const l of ['easy', 'medium', 'difficult']) { const s = JSON.stringify(publicView(5, l)); assert.ok(!/"a":|"why"|"ref"|"v":/.test(s)) }
  assert.ok(publicView(4, 'difficult').questions[0].hidden >= 1)
})
test('Easy grading: all right, all wrong, and pass mark 70%', () => {
  const right = bank[5].easy.map(q => q.a)
  assert.equal(grade(5, 'easy', right).percent, 100)
  assert.equal(grade(5, 'easy', right.map(() => null)).percent, 0)
  const r = grade(1, 'easy', [0, 0, 1, 0, 0, 1]); assert.equal(r.percent, 83); assert.ok(r.passed)       // 5 of 6 >= 70
  assert.equal(grade(1, 'easy', [0, 0, 0, 1, 1, 1]).percent, 33)
  assert.equal(grade(1, 'easy', [0, 0, 0, 1, 1, 1]).passed, false)                                       // 2 of 6 = 33 < 70
})
test('Medium grading ignores spacing and quote style, rejects blanks, pass mark 40%', () => {
  assert.equal(norm("print( 'Hi' )"), 'print("Hi")')
  assert.ok(grade(2, 'medium', ['age=25', 'b+a', 'x =   12', 'x, y = y, x']).passed)
  const r = grade(2, 'medium', ['', '', '', '']); assert.equal(r.percent, 0); assert.equal(r.passed, false)
  assert.equal(grade(6, 'medium', ['13 <= age <= 19', 'wrong', 'wrong', 'wrong']).percent, 25)
  assert.equal(grade(6, 'medium', ['13 <= age <= 19', '"a" in "banana"', 'no', 'no']).passed, true)   // 50% >= 40
})
test('bad input is rejected', () => {
  assert.throws(() => grade(1, 'easy', [0, 0]), /Answer every/)
  assert.throws(() => grade(1, 'easy', [9, 0, 0, 0, 0, 0]), /Invalid/)
  assert.throws(() => grade(2, 'medium', [1, 2, 3, 4]), /Invalid/)
  assert.throws(() => grade(99, 'easy', []), /not available/)
})
test('Difficult grading is refused until the sandbox exists', () => {
  assert.throws(() => grade(1, 'difficult', ['print(1)']), (e) => e.status === 501 && e.code === 'SANDBOX_PENDING')
})
test('Days 8–13 (Control Flow) have all three levels and grade correctly', () => {
  for (let d = 8; d <= 13; d++) for (const l of ['easy', 'medium', 'difficult']) assert.ok(bank[d][l].length >= 1, `day ${d} ${l}`)
  assert.equal(grade(10, 'easy', bank[10].easy.map(q => q.a)).percent, 100)
  assert.ok(grade(9, 'medium', ['"odd" if n%2==0 else "even"', '"pass" if marks>=40 else "fail"', 'a if a > b else b', '"hot" if temp > 30 else "mild"']).percent >= 75)
})
test('Days 14–17 (Data Structures) have all three levels and grade correctly', () => {
  for (let d = 14; d <= 17; d++) for (const l of ['easy', 'medium', 'difficult']) assert.ok(bank[d][l].length >= 1, `day ${d} ${l}`)
  assert.equal(grade(16, 'easy', bank[16].easy.map(q => q.a)).percent, 100)
  assert.equal(grade(17, 'medium', ['[x * x for x in range(1,4)]', 'grid[-1][-1]', '[i for i in nums if i%2==0]', 'sum(grid[0])']).percent, 100)
})
test('Days 18–21 (tuples, sets, dictionaries, nested data) have all three levels and grade correctly', () => {
  for (let d = 18; d <= 21; d++) for (const l of ['easy', 'medium', 'difficult']) assert.ok(bank[d][l].length >= 1, `day ${d} ${l}`)
  assert.equal(grade(20, 'easy', bank[20].easy.map(q => q.a)).percent, 100)
  assert.equal(grade(20, 'medium', ["d['b']", 'd["c"]=3', 'd.get("z",0)', 'sum(d.values())']).percent, 100)
  assert.equal(grade(18, 'medium', ['(1,2,3)', 'wrong', 'x,y=point', '(7,)']).percent, 75)
})
test('Days 22–27 (Functions and Modules) have all three levels and grade correctly', () => {
  for (let d = 22; d <= 27; d++) for (const l of ['easy', 'medium', 'difficult']) assert.ok(bank[d][l].length >= 1, `day ${d} ${l}`)
  assert.equal(grade(26, 'easy', bank[26].easy.map(q => q.a)).percent, 100)
  assert.equal(grade(25, 'medium', ['lambda x:x*2', 'list(map(lambda n: n+10, nums))', 'list(filter(lambda x: x%2==0, nums))', 'lambda a, b: a + b']).percent, 100)
  assert.equal(grade(24, 'medium', ['def total(*args):', 'count(b=2, a=1)', 'global score', 'def info(**kwargs):']).percent, 100)
})
test('Days 28–33 (OOP) have all three levels and grade correctly', () => {
  for (let d = 28; d <= 33; d++) for (const l of ['easy', 'medium', 'difficult']) assert.ok(bank[d][l].length >= 1, `day ${d} ${l}`)
  assert.equal(grade(31, 'easy', bank[31].easy.map(q => q.a)).percent, 100)
  assert.equal(grade(29, 'medium', ['def __init__(self,name):', 'self.name=name', 'Student("Ria").name', 'Box().w']).percent, 100)
  assert.equal(grade(33, 'medium', ['super().__init__(x)', '@classmethod', 'len(Book("Python"))', '__str__']).percent, 100)
})
test('Days 34–40 (Advanced Python) have all three levels and grade correctly', () => {
  for (let d = 34; d <= 40; d++) for (const l of ['easy', 'medium', 'difficult']) assert.ok(bank[d][l].length >= 1, `day ${d} ${l}`)
  assert.equal(grade(37, 'easy', bank[37].easy.map(q => q.a)).percent, 100)
  assert.equal(grade(39, 'medium', ['r"\\d+"', 're.findall(r"\\d", "a1b2c3")', 're.sub(r"\\d", "#", "a1b2")', 'import re']).percent, 100)
  assert.equal(grade(34, 'medium', ['except ZeroDivisionError:', "raise ValueError('bad')", 'finally:', 'except ValueError:']).percent, 100)
})
test('the whole 45-day course has Easy, Medium and Difficult challenges', () => {
  for (let d = 1; d <= 45; d++) for (const l of ['easy', 'medium', 'difficult']) assert.ok(bank[d]?.[l]?.length >= 1, `day ${d} ${l}`)
  assert.equal(Object.keys(bank).length, 45)
})
test('Days 41–45 (Projects and Final Challenge) grade correctly; the final has the most questions', () => {
  assert.equal(grade(45, 'easy', bank[45].easy.map(q => q.a)).percent, 100)
  assert.ok(bank[45].easy.length > bank[44].easy.length && bank[45].difficult.length === 3)
  assert.equal(grade(42, 'medium', ['sum(s.values())/len(s)', 's["B"]=90', 'min(s,key=s.get)', 'max(s.values())']).percent, 100)
  assert.equal(grade(45, 'medium', ['max(words, key=len)', 'wrong', 'wrong', 'wrong', 'lambda x: x%2==0']).percent, 40)
})
