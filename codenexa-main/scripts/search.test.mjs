import test from 'node:test'
import assert from 'node:assert/strict'
import { functions, categories, levels } from '../src/data/functions.js'
import { searchFunctions as s } from '../src/utils/search.js'
const names = (r) => r.map(f => f.name)
test('the library has at least 100 distinct entries, with the 120–150 target', () => {
  assert.ok(functions.length >= 120 && functions.length <= 150, 'count ' + functions.length)
  assert.equal(new Set(functions.map(f => f.name)).size, functions.length)                 // no duplicates
  assert.equal(new Set(functions.map(f => f.code)).size, functions.length)                 // no copy-pasted examples
})
test('every entry has all nine required parts and a real category and level', () => {
  for (const f of functions) {
    for (const k of ['name', 'syntax', 'what', 'why', 'when', 'code', 'cat', 'level']) assert.ok(f[k], f.name + ' ' + k)
    assert.ok(typeof f.out === 'string' && f.out.length, f.name + ' out'); assert.ok(categories.includes(f.cat), f.name); assert.ok(levels.includes(f.level), f.name)
  }
  assert.equal(categories.length, 14); for (const c of categories) assert.ok(functions.some(f => f.cat === c), 'empty category ' + c)
})
test('the functions named in the brief and the first-version entries are all there', () => {
  for (const n of ['print', 'input', 'len', 'type', 'range', 'sum', 'max', 'min', 'sorted', 'enumerate', 'zip', 'any', 'all', 'abs', 'round', 'int', 'float', 'str']) assert.ok(functions.some(f => f.name === n), n)
  assert.equal(functions.filter(f => f.q).length, 18)                                      // practice questions kept
  assert.ok(functions.filter(f => f.day).every(f => f.day >= 1 && f.day <= 45))
})
test('every entry can be found by searching its own name', () => {
  for (const f of functions) assert.ok(names(s(functions, f.name)).includes(f.name), f.name)
  for (const f of functions) assert.equal(names(s(functions, f.name + '()'))[0], f.name, f.name + '()')
})
test('search: exact name first, case and brackets ignored, short method names work', () => {
  assert.equal(s(functions).length, functions.length)
  assert.equal(names(s(functions, 'PRINT()'))[0], 'print'); assert.equal(names(s(functions, '  Sorted '))[0], 'sorted')
  assert.ok(names(s(functions, 'upper')).slice(0, 2).includes('str.upper')); assert.equal(names(s(functions, 'sort'))[0], 'list.sort')
})
test('search by category and by meaning', () => {
  assert.ok(s(functions, 'dictionary').every(f => f.cat === 'Dictionary Methods' || [f.what, f.why, f.when, f.syntax].join(' ').toLowerCase().includes('dictionary') || f.name.includes('dictionary')))
  assert.equal(names(s(functions, 'set methods')).slice(0, 13).filter(n => n.startsWith('set.')).length, 13)
  assert.ok(names(s(functions, 'adds')).includes('sum')); assert.deepEqual(s(functions, 'zzzzzz'), [])
})
test('category and difficulty filters work alone and together', () => {
  assert.equal(s(functions, '', 'Tuple Operations').length, 2); assert.equal(s(functions, '', 'String Methods').length, 34)
  for (const l of levels) assert.ok(s(functions, '', 'All', l).length > 0 && s(functions, '', 'All', l).every(f => f.level === l))
  assert.ok(s(functions, '', 'List Methods', 'Intermediate').every(f => f.cat === 'List Methods' && f.level === 'Intermediate'))
  assert.equal(s(functions, 'zzzz', 'String Methods', 'Beginner').length, 0)
})
