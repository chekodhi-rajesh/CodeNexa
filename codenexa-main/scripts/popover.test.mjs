import test from 'node:test'
import assert from 'node:assert/strict'
import { placePopover } from '../src/utils/popover.js'
// A Log out button at the far right of the navbar, the way it sits on a real page.
const button = (vw) => ({ left: vw - 20 - 96, right: vw - 20, bottom: 56, width: 96 })
test('on desktop the popover opens on the RIGHT side, with its right edge under the button', () => {
  for (const vw of [1920, 1440, 1280, 1024, 768]) {
    const p = placePopover({ viewportWidth: vw, anchor: button(vw) }); const left = vw - p.right - p.width
    assert.equal(vw - p.right, button(vw).right, 'right edges line up at ' + vw)       // the old bug put this near the LEFT of the screen
    assert.ok(left + p.width / 2 > vw / 2, 'popover is in the right half at ' + vw); assert.ok(p.right <= 30, 'close to the right edge at ' + vw)
  }
})
test('it never leaves the screen, even on small phones', () => {
  for (const vw of [414, 390, 375, 360, 320, 280]) {
    const p = placePopover({ viewportWidth: vw, anchor: button(vw) }); const left = vw - p.right - p.width
    assert.ok(left >= 8 - 0.001 && vw - p.right <= vw - 8 + 0.001, `fits at ${vw}`); assert.ok(p.width <= vw - 16)
  }
})
test('it opens just below the button and the arrow points at the middle of the button', () => {
  for (const vw of [1440, 375]) {
    const b = button(vw), p = placePopover({ viewportWidth: vw, anchor: b }); assert.equal(p.top, b.bottom + 12)
    const arrowX = vw - p.right - p.arrow - 7; assert.ok(Math.abs(arrowX - (b.left + b.width / 2)) <= 1, 'arrow aims at the button at ' + vw)
    assert.ok(p.arrow >= 18 && p.arrow <= p.width - 32)
  }
})
test('a button in the middle of the screen still gets a visible popover', () => {
  const p = placePopover({ viewportWidth: 1000, anchor: { left: 400, right: 500, bottom: 50, width: 100 } }); const left = 1000 - p.right - p.width
  assert.ok(left >= 8 && 1000 - p.right <= 992); assert.equal(1000 - p.right, 500)
})
