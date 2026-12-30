import { type Axis, type Spring, step } from './motion.js'

/** Radius of a toolbox button (px at its 16px font size); everything below scales with it. */
const RADIUS = 18
/** The body swings behind the point it is held by, and jiggles as it stops. */
const SWING: Spring = { stiffness: 170, damping: 8 }
/** Stretch, pinch and height: softer than the swing, with a visible wobble. */
const JELLY: Spring = { stiffness: 320, damping: 13 }
/** Moves to the place it is dropped at. */
const FALL: Spring = { stiffness: 300, damping: 24 }
const LANDING = 650
const FADE = 200
/** Hanging still it sways a little: radians to either side, and seconds there and back. */
const SWAY = 0.06
const SWAY_TIME = 1.7
/** How far below the hand the body's resting centre hangs, so that the hand holds the tip. */
const HANG = 27

interface Point {
  x: number
  y: number
}

/**
 * The lifted button: a soft dumpling held by the top of its head. It stretches to a point where it
 * is pinched, sways below the pointer, swings after it and squashes when put down.
 *
 * Its rim and shadow are drop shadows of the outline as it is on screen, on a layer that never
 * turns: they always fall straight down, however the body swings.
 */
export function createMochi(button: HTMLElement, from: Point, still: boolean) {
  const style = getComputedStyle(button)
  const color = style.getPropertyValue('--ipe-toolbox-btn-color')
  const unit = button.offsetWidth / 2 / RADIUS

  const el = document.createElement('div')
  el.className = 'tbp-mochi'
  el.style.setProperty('--ipe-toolbox-btn-color', color)
  el.style.color = style.color
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.classList.add('tbp-mochi__body')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  svg.append(path)
  const shade = document.createElement('div')
  shade.className = 'tbp-mochi__shade'
  const icon = document.createElement('div')
  icon.className = 'tbp-mochi__icon'
  icon.append(...[...button.childNodes].map((node) => node.cloneNode(true)))
  shade.append(icon)
  el.append(svg, shade)

  let hand = from
  let at = from
  let bob: { x: Axis; y: Axis } | undefined
  let stretch: Axis = { x: 0, v: 0 }
  /** 0 on the toolbox, 1 held up */
  let held: Axis = { x: still ? 1 : 0, v: 0 }
  let landing: { to: Point; x: Axis; y: Axis; until: number; squashed: boolean } | undefined
  let frame = 0
  let last = 0
  let age = 0

  function draw() {
    // The wobble fades out before the real button takes over, or the swap shows
    const calm = landing ? Math.min(Math.max((landing.until - last) / FADE, 0), 1) : 1
    // How far the body trails the hand turns into swing (sideways) and stretch (up and down)
    const lagX = bob ? at.x - bob.x.x : 0
    const sway = SWAY * Math.sin((age / SWAY_TIME) * 2 * Math.PI)
    const swing = calm * (0.65 * Math.tanh(lagX / unit / 36) + sway)
    const pinch = calm * Math.max(held.x, 0)
    const tall = 1 + (calm * stretch.x) / (2 * RADIUS)
    const wide = 1 / Math.sqrt(tall)

    // The hand holds the tip; the body hangs from it
    const peak = 7 * pinch
    const tip = -RADIUS - 4 * pinch
    const belly = tip + (RADIUS + peak) * tall
    const sin = Math.sin(swing)
    const cos = Math.cos(swing)
    const turn = (x: number, y: number) => [
      (x * cos - (y - tip) * sin) * unit,
      (tip + x * sin + (y - tip) * cos) * unit,
    ]
    const outline: string[] = []
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * 2 * Math.PI
      const off = Math.min(a, 2 * Math.PI - a)
      const r = RADIUS + peak * Math.exp(-((off / 0.32) ** 2))
      // Heavy at the bottom, narrow at the shoulders
      const sag = 1 - 0.09 * pinch * Math.cos(a)
      const [x, y] = turn(Math.sin(a) * r * wide * sag, belly - Math.cos(a) * r * tall)
      outline.push(`${x!.toFixed(2)} ${y!.toFixed(2)}`)
    }
    path.setAttribute('d', `M${outline.join('L')}Z`)
    const [x, y] = turn(0, belly)
    shade.style.translate = `${x}px ${y}px`
    icon.style.transform = `rotate(${swing}rad) scale(${wide}, ${tall})`

    el.style.translate = `${at.x}px ${at.y - (4 + 5 * calm * held.x) * unit}px`
    el.style.setProperty('--tbp-drop', `${(2 + 9 * pinch) * unit}px`)
  }

  /** From where the button sat to below the hand, as it is picked up. */
  function hang() {
    at = {
      x: from.x + (hand.x - from.x) * held.x,
      y: from.y + (hand.y + HANG * unit - from.y) * held.x,
    }
  }

  function tick(now: number) {
    age += (now - last) / 1000
    // Cap the springs' step, or they fly off after a pause
    const dt = Math.min((now - last) / 1000, 1 / 30)
    last = now
    bob ??= { x: { x: at.x, v: 0 }, y: { x: at.y, v: 0 } }
    for (let i = 0; i < 4; i++) {
      if (landing) {
        landing.x = step(landing.x, landing.to.x, dt / 4, FALL)
        landing.y = step(landing.y, landing.to.y, dt / 4, FALL)
        at = { x: landing.x.x, y: landing.y.x }
      } else hang()
      bob.x = step(bob.x, at.x, dt / 4, SWING)
      bob.y = step(bob.y, at.y, dt / 4, SWING)
      // Pulled up it grows longer, pushed down it flattens
      const pull = landing ? 0 : 8 * Math.tanh((bob.y.x - at.y) / unit / 24)
      stretch = step(stretch, pull, dt / 4, JELLY)
      held = step(held, landing ? 0 : 1, dt / 4, JELLY)
    }
    if (landing && !landing.squashed && landing.until - now < LANDING - 120) {
      landing.squashed = true
      stretch = { ...stretch, v: stretch.v - 190 }
    }
    draw()
    frame = requestAnimationFrame(tick)
  }

  return {
    el,
    /** Hold it by its tip at this point, from the toolbox's origin. */
    move(to: Point) {
      hand = to
      if (still) {
        hang()
        draw()
      } else if (!frame) {
        // Off the table with a tug
        stretch = { x: 0, v: 170 }
        last = performance.now()
        draw()
        frame = requestAnimationFrame(tick)
      }
    },
    /** Put it down; it ends as round as the real button that takes its place. */
    async land(to: Point) {
      if (still) return
      const x = { x: at.x, v: 0 }
      landing = { to, x, y: { x: at.y, v: 0 }, until: performance.now() + LANDING, squashed: false }
      await new Promise((resolve) => setTimeout(resolve, LANDING + 30))
    },
    remove() {
      cancelAnimationFrame(frame)
      el.remove()
    },
  }
}
