// Puts one import line at the very top of a file's text and leaves EVERYTHING else exactly as it was
// (same line endings, same invisible Windows marker if there is one). Safe to run twice.
export function addLoaderLine(text, line) {
  const bom = text.charCodeAt(0) === 0xFEFF, body = bom ? text.slice(1) : text
  const eol = body.includes('\r\n') ? '\r\n' : '\n'
  if (body.split(/\r?\n/).find(l => l.startsWith('import ')) === line) return { text, changed: false }   // already the first import
  const rest = body.split(/(?<=\n)/).filter(l => l.replace(/\r?\n$/, '').trim() !== line).join('')          // drop an old copy that sits somewhere else
  return { text: (bom ? '\uFEFF' : '') + line + eol + rest, changed: true }
}
