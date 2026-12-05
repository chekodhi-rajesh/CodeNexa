// Filters and ranks the function library. Pure function, so it is easy to test.
// Rank: exact name (so format finds the built-in before str.format), then the method short name, then names starting with the text, then names containing it, then category, then the explanation text.
// "upper" finds str.upper because the part after the dot counts as the short name.
export function searchFunctions(list, query = '', category = 'All', level = 'All') {
  const q = query.trim().toLowerCase().replace(/\(\)?$/, '')
  return list
    .filter(f => (category === 'All' || f.cat === category) && (level === 'All' || f.level === level))
    .map((f, i) => {
      const short = f.name.split('.').pop()
      const score = !q ? 0 : f.name === q ? 100 : short === q ? 90 : (f.name.startsWith(q) || short.startsWith(q)) ? 80 : f.name.includes(q) ? 60
        : f.cat.toLowerCase().includes(q) ? 40 : [f.what, f.why, f.when, f.syntax].join(' ').toLowerCase().includes(q) ? 20 : -1
      return { f, score, i }
    })
    .filter(x => x.score >= 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)   // same score keeps the library's own order
    .map(x => x.f)
}
