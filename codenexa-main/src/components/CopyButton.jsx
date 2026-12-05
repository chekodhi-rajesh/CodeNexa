import { useState } from 'react'
// Copies text to the clipboard (with a fallback for older browsers) and says so.
export default function CopyButton({ text, label = 'Copy code' }) {
  const [state, setState] = useState('')
  async function copy() {
    try { await navigator.clipboard.writeText(text); setState('Copied!') }
    catch {
      const box = document.createElement('textarea'); box.value = text; document.body.appendChild(box); box.select()
      try { document.execCommand('copy'); setState('Copied!') } catch { setState('Press Ctrl+C to copy') }
      box.remove()
    }
    setTimeout(() => setState(''), 1800)
  }
  return <button className="btn" onClick={copy} aria-live="polite">{state || label}</button>
}
