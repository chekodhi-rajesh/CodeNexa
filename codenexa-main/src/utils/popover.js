// Where to put the logout popover so it sits under the Log out button, with its RIGHT edge lined up with the button's right edge.
// If that would push its left edge off the screen (a narrow phone), it slides right just enough to stay fully visible.
export const POPOVER_WIDTH = 340
export function placePopover({ viewportWidth: vw, anchor, width = POPOVER_WIDTH, gap = 12, margin = 8 }) {
  const w = Math.min(width, vw - 2 * margin)
  let right = Math.max(margin, vw - anchor.right)               // distance from the screen's right edge
  if (vw - right - w < margin) right = vw - margin - w          // left edge would leave the screen: keep it inside
  const center = anchor.left + anchor.width / 2
  const arrow = Math.min(Math.max(vw - right - center - 7, 18), w - 32)   // the arrow points at the middle of the button
  return { top: anchor.bottom + gap, right, width: w, arrow }
}
