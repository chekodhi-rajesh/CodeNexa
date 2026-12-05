import { foundation } from './foundation.js'
import { controlflow } from './controlflow.js'
import { datastructures } from './datastructures.js'
import { functionsmodules } from './functionsmodules.js'
import { oop } from './oop.js'
import { advanced } from './advanced.js'
import { projects } from './projects.js'
// Add new lesson batches here (controlflow.js, datastructures.js, ...) as they are written.
const all = [...foundation, ...controlflow, ...datastructures, ...functionsmodules, ...oop, ...advanced, ...projects]
export const getLesson = (day) => all.find(l => l.day === day) || null
export const lessonDays = all.map(l => l.day)
