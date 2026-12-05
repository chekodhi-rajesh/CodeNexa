// Achievement rules, computed from the progress summary the server sends. Nothing extra is stored.
// earned(s) -> true/false, progress(s) -> [current, target]. The first four keep the ids and names the dashboard already used.
const done = (s, a, b) => s.completedDays.filter(d => d >= a && d <= b).length
const range = (id, icon, name, a, b) => ({ id, icon, name, group: 'Course sections', desc: `Complete Days ${a}–${b}`, earned: (s) => done(s, a, b) === b - a + 1, progress: (s) => [done(s, a, b), b - a + 1] })
const count = (id, icon, name, group, desc, key, target) => ({ id, icon, name, group, desc, earned: (s) => s[key] >= target, progress: (s) => [Math.min(s[key], target), target] })
const levelsOf = (s) => Object.values(s.days || {}).flatMap(d => ['easy', 'medium', 'difficult'].map(l => d[l]).filter(Boolean))
const flag = (id, icon, name, desc, test) => ({ id, icon, name, group: 'Skills', desc, earned: (s) => test(s), progress: (s) => [test(s) ? 1 : 0, 1] })
export const achievements = [
  count('first-day', '🥇', 'First Day', 'Milestones', 'Complete your first day', 'completedCount', 1),
  count('streak-7', '🔥', '7-Day Streak', 'Streaks', 'Learn 7 days in a row', 'streak', 7),
  range('data-master', '🧠', 'Data Master', 14, 21),
  count('course-complete', '🏆', 'Course Complete', 'Milestones', 'Complete all 45 days', 'completedCount', 45),
  range('foundation', '🧱', 'Foundation Builder', 1, 7), range('flow', '🔀', 'Flow Controller', 8, 13),
  range('functions', '🪄', 'Function Wizard', 22, 27), range('oop', '🏗️', 'Object Architect', 28, 33),
  range('advanced', '🚀', 'Advanced Adventurer', 34, 40), range('projects', '🎯', 'Project Champion', 41, 45),
  count('days-10', '🔟', '10 Days Done', 'Milestones', 'Complete 10 days', 'completedCount', 10),
  count('halfway', '⛰️', 'Halfway There', 'Milestones', 'Complete 23 days', 'completedCount', 23),
  count('streak-3', '⚡', '3-Day Streak', 'Streaks', 'Learn 3 days in a row', 'streak', 3),
  count('streak-14', '🌟', 'Two-Week Streak', 'Streaks', 'Learn 14 days in a row', 'streak', 14),
  count('streak-30', '💎', 'Unstoppable', 'Streaks', 'Learn 30 days in a row', 'streak', 30),
  count('xp-100', '✨', 'XP Starter', 'XP and levels', 'Earn 100 XP', 'xp', 100),
  count('xp-500', '🎖️', 'XP Hunter', 'XP and levels', 'Earn 500 XP', 'xp', 500),
  count('xp-1000', '👑', 'XP Legend', 'XP and levels', 'Earn 1000 XP', 'xp', 1000),
  count('level-5', '⭐', 'Level 5', 'XP and levels', 'Reach level 5', 'level', 5),
  flag('perfect', '💯', 'Perfectionist', 'Score 100% on any challenge', (s) => levelsOf(s).some(l => l.best === 100)),
  flag('double', '✌️', 'Double Pass', 'Pass both Easy and Medium on the same day', (s) => Object.values(s.days || {}).some(d => d.easy?.passed && d.medium?.passed)),
  flag('persistent', '💪', 'Never Give Up', 'Pass a challenge after 3 or more attempts', (s) => levelsOf(s).some(l => l.passed && l.attempts >= 3))
]
export const achievementGroups = [...new Set(achievements.map(a => a.group))]
