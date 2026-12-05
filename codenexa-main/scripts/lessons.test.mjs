import test from 'node:test'
import assert from 'node:assert/strict'
import { getLesson, lessonDays } from '../src/data/lessons/index.js'
import { days } from '../src/data/syllabus.js'
test('every one of the 45 syllabus days has a complete lesson', () => {
  assert.deepEqual(lessonDays, days.map(d => d.day))
  for (const d of days) {
    const l = getLesson(d.day)
    for (const k of ['intro', 'defs', 'syntax', 'examples', 'uses', 'steps', 'flow', 'quick', 'practice']) assert.ok(l[k] && l[k].length, `day ${d.day} ${k}`)
    for (const q of l.quick) assert.ok(q[2] >= 0 && q[2] < q[1].length, `day ${d.day} quick answer`)
  }
})
