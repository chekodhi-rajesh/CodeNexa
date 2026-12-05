import { useEffect, useRef } from 'react'
// Accessible dialog: Escape and a click outside close it, Tab stays inside, focus returns to the button that opened it.
export default function Modal({ title, onClose, children, wide = false, initialFocus }) {
  const ref = useRef(null)
  useEffect(() => {
    const opener = document.activeElement, node = ref.current, overflow = document.body.style.overflow
    const items = () => [...node.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    ;(initialFocus ? node.querySelector(initialFocus) : items()[0])?.focus()
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); return }
      if (e.key !== 'Tab') return
      const list = items(); if (!list.length) return
      const first = list[0], last = list[list.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; opener?.focus?.() }
  }, [])   // eslint-disable-line react-hooks/exhaustive-deps
  return (<div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
    <div ref={ref} className={'card modal' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <h2 id="modal-title">{title}</h2>{children}</div></div>)
}
