export type Corner = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
export type Group = 'group1' | 'group2'

export interface Spring {
  stiffness: number
  damping: number
}

// Both springs are critically damped (damping = 2√stiffness): the toolbox is a large target, and
// any overshoot or wobble on it reads as lag, not play.
/** Follows the pointer while dragging, a few frames behind it. */
export const DRAG: Spring = { stiffness: 1600, damping: 80 }
/** Settles where the pointer let go, and moves the buttons that change sides. */
export const SNAP: Spring = { stiffness: 400, damping: 40 }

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
 * The spring as a CSS `linear()` easing from 0 to 1, for the buttons that swap sides when the
 * toolbox lands on another corner, so they move in step with the toggler.
 */
export function springEasing(spring: Spring, duration = 0.4, samples = 24) {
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
  /** The button's name when it was last seen, to list it while its plugin is not loaded */
  name?: string
}

export interface Row extends Placement {
  loaded: boolean
}

/**
 * The buttons of `group` as the settings list them: the saved ones in their saved order, loaded or
 * not, then the loaded ones not saved yet in their current order (the toolbox places them after).
 */
export function rowsOf(
  saved: readonly Placement[],
  current: readonly Placement[],
  group: Group,
): Row[] {
  const loaded = new Map(current.map((p) => [p.id, p]))
  const known = new Set(saved.map((p) => p.id))
  return [
    ...saved
      .filter((p) => p.group === group)
      .map((p) => ({
        ...p,
        name: loaded.get(p.id)?.name ?? p.name,
        loaded: loaded.has(p.id),
      })),
    ...current
      .filter((p) => p.group === group && !known.has(p.id))
      .map((p) => ({ ...p, loaded: true })),
  ]
}

/**
 * The order to save once button `id` sits in `group` with `rank` loaded buttons between it and the
 * toggler. Buttons that are not loaded are not on screen; they keep their place in the list.
 */
export function placeAt(
  saved: readonly Placement[],
  current: readonly Placement[],
  id: string,
  group: Group,
  rank: number,
): Required<Placement>[] {
  const rows = [...rowsOf(saved, current, 'group1'), ...rowsOf(saved, current, 'group2')]
  const moved = rows.find((row) => row.id === id)
  const rest = rows.filter((row) => row !== moved)
  if (moved) {
    const loaded = rest.filter((row) => row.group === group && row.loaded)
    const next = loaded[loaded.length - rank]
    rest.splice(next ? rest.indexOf(next) : rest.length, 0, { ...moved, group })
  }
  return rest.map(({ id, group, name = '' }) => ({ id, group, name }))
}

/** A unit step along a screen axis */
export interface Direction {
  x: number
  y: number
}

/** Which way each group runs away from the toggler. */
export function directionsOf(corner: Corner, spread?: Spread): Record<Group, Direction> {
  if (spread === 'row') return { group1: { x: 1, y: 0 }, group2: { x: -1, y: 0 } }
  if (spread === 'column') return { group1: { x: 0, y: -1 }, group2: { x: 0, y: 1 } }
  return {
    group1: { x: 0, y: corner.startsWith('top') ? 1 : -1 },
    group2: { x: corner.endsWith('left') ? 1 : -1, y: 0 },
  }
}

/** Both groups on either side of the toggler: a `row` along a top or bottom edge, a `column` along a side. */
export type Spread = 'row' | 'column'

/**
 * Whether the toolbox can spread out where its toggler sits: along the edge it is closer to, with
 * room on both sides for the group that opens there (`lengths`, px). The row (group2) takes the
 * left or upper side, the column (group1) the right or lower one. Near a corner one side is short,
 * so it stays an L.
 */
export function spreadOf(
  toggler: { left: number; top: number; right: number; bottom: number },
  width: number,
  height: number,
  lengths: { group1: number; group2: number },
): Spread | undefined {
  const toSides = Math.min(toggler.left, width - toggler.right)
  const toEnds = Math.min(toggler.top, height - toggler.bottom)
  if (toEnds <= toSides) {
    if (toggler.left >= lengths.group2 && width - toggler.right >= lengths.group1) return 'row'
  } else if (toggler.top >= lengths.group1 && height - toggler.bottom >= lengths.group2) {
    return 'column'
  }
}

/** An expanded group is safe to keep visible only if it fits inside the viewport. */
export function fitsViewport(
  rect: { left: number; top: number; right: number; bottom: number },
  width: number,
  height: number,
  margin = 8,
) {
  return (
    rect.right > rect.left &&
    rect.bottom > rect.top &&
    rect.left >= margin &&
    rect.top >= margin &&
    rect.right <= width - margin &&
    rect.bottom <= height - margin
  )
}

/**
 * The icon colour that reads on a button of colour `hex` (#rrggbb): black or white, whichever has
 * the higher WCAG contrast against it.
 */
export function iconColorFor(hex: string) {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const luminance = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
  // Contrast with black (L + 0.05) / 0.05 beats contrast with white 1.05 / (L + 0.05) above ~0.179
  return (luminance + 0.05) / 0.05 > 1.05 / (luminance + 0.05) ? '#000' : '#fff'
}
