import { normalize, summarize } from './progress.js'
// Only learners who switched "Show me on the leaderboard" on appear, and only username and scores are exposed.
export function buildLeaderboard(allUsers, limit = 10) {
  return allUsers.filter(u => u.settings?.showOnLeaderboard === true).map((u) => {
    const s = summarize(normalize(u.progress)); return { username: u.username, xp: s.xp, level: s.level, completed: s.completedCount, streak: s.streak }
  }).sort((a, b) => b.xp - a.xp || b.completed - a.completed || a.username.localeCompare(b.username)).slice(0, limit).map((r, i) => ({ rank: i + 1, ...r }))
}
