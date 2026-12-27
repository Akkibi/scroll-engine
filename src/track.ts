import type { Scroll } from './index.js'

export interface Tracked {
  top: number
  left: number
  width: number
  height: number
  progress: number
  inView: boolean
}

export function createTracker(scroll: Scroll, root: HTMLElement) {
  const items = new Map<HTMLElement, Tracked>()

  const measure = () => {
    const y = scroll.state.current
    for (const [el, t] of items) {
      const r = el.getBoundingClientRect()
      t.top = r.top + y
      t.left = r.left
      t.width = r.width
      t.height = r.height
    }
  }
  const ro = new ResizeObserver(measure)
  ro.observe(root)
  addEventListener('resize', measure)

  return {
    add(el: HTMLElement) {
      const t: Tracked = { top: 0, left: 0, width: 0, height: 0, progress: 0, inView: false }
      items.set(el, t)
      ro.observe(el)
      measure()
      return t
    },
    update() {
      const y = scroll.state.current
      const vh = innerHeight
      for (const t of items.values()) {
        const span = t.height + vh
        t.progress = Math.min(1, Math.max(0, (y + vh - t.top) / span))
        t.inView = y + vh > t.top && y < t.top + t.height
      }
    },
    remove(el: HTMLElement) {
      items.delete(el)
      ro.unobserve(el)
    },
    clear() {
      for (const el of items.keys()) ro.unobserve(el)
      items.clear()
    },
    measure,
    destroy() {
      ro.disconnect()
      removeEventListener('resize', measure)
      items.clear()
    },
  }
}

export type Tracker = ReturnType<typeof createTracker>
