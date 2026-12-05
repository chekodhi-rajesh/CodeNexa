import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { placePopover } from '../utils/popover.js'
// Logout confirmation that opens right under the Log out button, with an arrow pointing at it.
// It is drawn at the top level of the page (a portal) so the navbar cannot clip it, and it re-aligns when the window changes.
export default function LogoutPopover({ anchorRef, onCancel, onConfirm, busy }) {
  const box = useRef(null); const [pos, setPos] = useState(null)
  useLayoutEffect(() => {
    const place = () => {
      const r = anchorRef.current?.getBoundingClientRect(); if (!r) return
      setPos(placePopover({ viewportWidth: window.innerWidth, anchor: r }))
    }
    place(); window.addEventListener('resize', place); window.addEventListener('scroll', place, true)
    return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true) }
  }, [anchorRef])
  const ready = Boolean(pos)
  useEffect(() => {
    if (!ready) return
    const anchor = anchorRef.current, node = box.current
    const items = () => [...node.querySelectorAll('button:not([disabled])')]
    node.querySelector('[data-cancel]')?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onCancel(); return }
      if (e.key !== 'Tab') return
      const list = items(); if (!list.length) return
      const first = list[0], last = list[list.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); anchor?.focus?.() }
  }, [ready])   // eslint-disable-line react-hooks/exhaustive-deps
  if (!pos) return null
  return createPortal(<>
    <div className="pop-dim" onMouseDown={busy ? undefined : onCancel} aria-hidden="true" />
    <div ref={box} className="logout-pop" role="dialog" aria-modal="true" aria-labelledby="logout-title" aria-describedby="logout-text" style={{ top: pos.top, right: pos.right, width: pos.width }}>
      <span className="pop-arrow" style={{ right: pos.arrow }} aria-hidden="true" />
      <div className="pop-icon" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v8" /><path d="M6.4 6.6a8 8 0 1 0 11.2 0" /></svg></div>
      <h2 id="logout-title">Log out?</h2>
      <p id="logout-text">Are you sure you want to log out?</p>
      <div className="pop-actions">
        <button className="btn" data-cancel onClick={onCancel} disabled={busy}>Cancel</button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Logging out…' : 'Yes, Logout'}</button></div>
    </div></>, document.body)
}
