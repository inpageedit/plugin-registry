export type Corner = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
export type Group = 'group1' | 'group2'

export interface Spring {
  stiffness: number
  damping: number
}

/** Follows the pointer while dragging: underdamped (about 3.9 Hz, ζ 0.45), so it trails and wobbles. */
export const DRAG: Spring = { stiffness: 600, damping: 22 }
/** Lands on a corner: softer and bouncier, overshooting before it settles. */
export const SNAP: Spring = { stiffness: 260, damping: 12 }

export interface Axis {
  x: number
  v: number
}

/** One semi-implicit Euler step of a unit-mass spring towards `target`; `dt` in seconds. */
export function step(axis: Axis, target: number, dt: number, spring: Spring): Axis {
  const v = axis.v + (spring.stiffness * (target - axis.x) - spring.damping * axis.v) * dt
  return { x: axis.x + v * dt, v }
}

export function settled(axis: Axis, target: number) {
  return Math.abs(axis.x - target) < 0.5 && Math.abs(axis.v) < 20
}

/** The corner whose quadrant holds the point (usually the toggler's centre). */
export function nearestCorner(x: number, y: number, width: number, height: number): Corner {
  return `${y < height / 2 ? 'top' : 'bottom'}-${x < width / 2 ? 'left' : 'right'}` as Corner
}

/**
 * Stretch along the motion and squash across it, by speed (px/s): a CSS transform for the
 * toggler. Capped so a fling never turns it into a noodle.
 */
export function squash(vx: number, vy: number) {
  const speed = Math.hypot(vx, vy)
  const amount = Math.min(speed / 4000, 0.28)
  if (amount < 0.01) return ''
  const angle = Math.atan2(vy, vx)
  return `rotate(${angle}rad) scale(${1 + amount}, ${1 - amount * 0.6}) rotate(${-angle}rad)`
}

/**
 * The spring as a CSS `linear()` easing from 0 to 1, for the buttons that swap sides when the
 * toolbox lands on another corner, so they bounce in step with the toggler.
 */
export function springEasing(spring: Spring, duration = 0.7, samples = 40) {
  const dt = 1 / 600
  const points: string[] = []
  let axis: Axis = { x: 0, v: 0 }
  let t = 0
  for (let i = 0; i <= samples; i++) {
    const until = (duration * i) / samples
    while (t < until) {
      axis = step(axis, 1, dt, spring)
      t += dt
    }
    points.push(String(Math.round((i === samples ? 1 : axis.x) * 1000) / 1000))
  }
  return `linear(${points.join(', ')})`
}

export interface Placement {
  id: string
  group: Group
}

/**
 * The saved order after moving `id` by `delta` within its group, or into `group`. Buttons that
 * are not loaded now keep their saved place; loaded ones missing from the saved order are
 * appended in their current order.
 */
export function moveButton(
  saved: readonly Placement[],
  current: readonly Placement[],
  id: string,
  change: { delta?: number; group?: Group }
): Placement[] {
  const known = new Set(saved.map((p) => p.id))
  const list = [...saved, ...current.filter((p) => !known.has(p.id))].map((p) => ({ ...p }))
  const from = list.findIndex((p) => p.id === id)
  if (from < 0) return list
  const item = list[from]!
  if (change.group && change.group !== item.group) {
    list.splice(from, 1)
    item.group = change.group
    list.push(item)
    return list
  }
  if (!change.delta) return list
  const loaded = new Set(current.map((p) => p.id))
  // Step over neighbours of the same group that are loaded, so a move is always visible.
  const siblings = list
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.group === item.group && (loaded.has(p.id) || p.id === id))
  const at = siblings.findIndex(({ p }) => p.id === id)
  const target = siblings[at + Math.sign(change.delta)]
  if (!target) return list
  list.splice(from, 1)
  list.splice(target.i, 0, item)
  return list
}
