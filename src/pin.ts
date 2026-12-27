import type { Tracked } from './track.js'

export function pinOffset(section: Tracked, y: number) {
  const range = Math.max(0, section.height - innerHeight)
  const offset = Math.min(range, Math.max(0, y - section.top))
  return { offset, progress: range ? offset / range : 0 }
}
