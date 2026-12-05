// User store. Chooses PostgreSQL when DATABASE_URL is set, otherwise the JSON file, then offers the same functions either way.
import crypto from 'crypto'
import { normalize } from '../services/progress.js'
import { mergeSettings, applyPatch } from '../services/settings.js'
import { normalizeInterview } from '../services/interview.js'
const usingPostgres = Boolean(process.env.DATABASE_URL)
const backend = (usingPostgres ? await import('./backends/pgUsers.js') : await import('./backends/jsonUsers.js')).default
export const storageName = usingPostgres ? 'postgres' : 'json file'
export const all = () => backend.list()
export const listAlarmUsers = () => backend.listAlarmUsers()
export const findByEmail = (email) => backend.getByEmail(email.toLowerCase())
export const findByUsername = (name) => backend.getByUsername(name.toLowerCase())
export const findById = (id) => backend.getById(id)
export const create = ({ username, email, passwordHash }) => backend.insert({ id: crypto.randomUUID(), username, email: email.toLowerCase(), passwordHash,
  createdAt: new Date().toISOString(), progress: {} })   // per-learner progress lives here from Phase 3
export const publicUser = ({ id, username, email, createdAt }) => ({ id, username, email, createdAt })
export const getProgress = async (id) => normalize((await findById(id))?.progress)
// Runs fn(progress) while the user's record is locked and saves the result. fn may throw to reject the change.
export const updateProgress = (id, fn) => backend.mutate(id, (u) => { const p = normalize(u.progress); const out = fn(p); u.progress = p; return out })
// Replaces only the password hash. passwordChangedAt lets the server end sessions started before the change.
export const updatePassword = (id, passwordHash) => backend.mutate(id, (u) => { u.passwordHash = passwordHash; u.passwordChangedAt = new Date().toISOString() })
// Settings are optional on a user record: accounts that never saved settings simply use the defaults.
export const getSettings = async (id) => mergeSettings((await findById(id))?.settings)
export const updateSettings = (id, patch) => backend.mutate(id, (u) => { u.settings = applyPatch(u.settings, patch); return u.settings })
// Web Push subscriptions (one per browser the learner enabled background reminders on; the newest five are kept).
export const addPushSubscription = (id, { endpoint, keys }) => backend.mutate(id, (u) => {
  const list = (u.pushSubscriptions || []).filter(s => s.endpoint !== endpoint); list.push({ endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth }, createdAt: new Date().toISOString() })
  u.pushSubscriptions = list.slice(-5)
})
export const removePushSubscription = (id, endpoint) => backend.mutate(id, (u) => { u.pushSubscriptions = (u.pushSubscriptions || []).filter(s => s.endpoint !== endpoint) })
export const markPushSent = (id, key) => backend.mutate(id, (u) => { u.pushLastKey = key })
// Interview section data (saved questions, mock history, coding progress). Optional on a user record.
export const getInterview = async (id) => normalizeInterview((await findById(id))?.interview)
export const updateInterview = (id, fn) => backend.mutate(id, (u) => { const state = normalizeInterview(u.interview); const out = fn(state); u.interview = state; return out })
