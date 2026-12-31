import { navigationInputBlocked } from './shortcuts'

export type MouseGesture = 'back' | 'forward' | 'previous' | 'next'

// CSS pixels. Leave short drags and ambiguous diagonals to the context menu.
export function mouseGesture(dx: number, dy: number): MouseGesture | null {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return null
  const x = Math.abs(dx)
  const y = Math.abs(dy)
  if (x >= 40 && x >= y * 1.5) return dx < 0 ? 'back' : 'forward'
  if (y >= 40 && y >= x * 1.5) return dy < 0 ? 'previous' : 'next'
  return null
}

function eligible(event: MouseEvent) {
  return event.button === 2 && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey
    && !navigationInputBlocked(event)
}

export function listenForMouseGestures(run: (dx: number, dy: number) => boolean) {
  let start: { x: number; y: number } | null = null
  let suppressMenu = false
  function reset() {
    start = null
    suppressMenu = false
  }
  function down(event: MouseEvent) {
    reset()
    if (eligible(event) && (event.buttons & ~2) === 0) {
      start = { x: event.clientX, y: event.clientY }
    }
  }
  function up(event: MouseEvent) {
    const from = start
    start = null
    if (!from || !eligible(event)) return
    if (run(event.clientX - from.x, event.clientY - from.y)) {
      event.preventDefault()
      suppressMenu = true
    }
  }
  function context(event: MouseEvent) {
    // Windows sends contextmenu after mouseup. Never let it reach the newly
    // restored row. A new press or a keyboard menu request clears the latch.
    if (suppressMenu && event.button === 2) {
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    reset()
  }
  window.addEventListener('mousedown', down, true)
  window.addEventListener('mouseup', up, true)
  window.addEventListener('contextmenu', context, true)
  window.addEventListener('blur', reset)
  window.addEventListener('keydown', reset, true)
  window.addEventListener('pointercancel', reset, true)
  return () => {
    window.removeEventListener('mousedown', down, true)
    window.removeEventListener('mouseup', up, true)
    window.removeEventListener('contextmenu', context, true)
    window.removeEventListener('blur', reset)
    window.removeEventListener('keydown', reset, true)
    window.removeEventListener('pointercancel', reset, true)
  }
}
