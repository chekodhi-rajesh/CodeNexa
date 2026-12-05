import { TOTAL_DAYS } from '../data/syllabus.js'
import { levels } from '../data/levels.js'
// All day/level links are built here so a day can never point at another day's challenge.
export const dayPath = (day) => `/day/${day}`
export const lessonPath = (day) => `/lesson/${day}`
export const challengePath = (day, level) => `/challenge/${day}/${level}`
export const resultPath = (day, level) => `/result/${day}/${level}`
export const parseDay = (v) => (/^\d+$/.test(v ?? '') && +v >= 1 && +v <= TOTAL_DAYS ? +v : null)
export const parseLevel = (v) => levels.find(l => l.slug === v) || null
