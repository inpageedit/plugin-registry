import { type Axis, type Spring, step } from './motion.js'

/** Pointer speed (px/s) that counts as shaking the toolbox. */
const SHAKE_SPEED = 1500
/** Seconds of shaking before the buttons start to spin. */
const CHARGE_TIME = 1.2
/**
 * Turning (radians) the pointer's heading must also add up to: shaking left and right turns it by
 * π each time, a circle by 2π, a straight drag hardly at all. Without it a fast drag across the
 * screen would start the spinner.
 */
const CHARGE_TURN = 6 * Math.PI
/** Spin gained per change in pointer velocity (deg/s per px/s): the harder the shake, the faster. */
const GAIN = 0.05
const MAX_SPIN = 3000
/** Friction: the spin falls to 1/e every this many seconds, so a full spin dies down in about 5 s. */
const FRICTION = 1.2
/** Below this (deg/s) the buttons stop spinning freely and settle on the next full turn. */
const SETTLE_SPEED = 40
/** Settles critically damped: no swing back past the resting place. */
const SETTLE: Spring = { stiffness: 40, damping: 2 * Math.sqrt(40) }

/**
 * The fidget spinner: shake the toolbox in several directions while dragging it (left and right,
 * up and down, in circles) and, after a moment, both groups of buttons spin around the toggler.
 * Shaking keeps them going, faster the harder it is; left alone they slow down over a few seconds
 * and settle back in place.
 */
export function createSpinner(container: HTMLElement, toggler: HTMLElement) {
  let charge = 0
  let turn = 0
  let last: { t: number; x: number; y: number } | undefined
  /** Pointer velocity (px/s), smoothed over a few moves */
  let velocity: { x: number; y: number } | undefined
  /** Which way it turns: the sign of the pointer path's curl, clockwise unless it curls the other way */
  let curl = 0
  let angle: Axis = { x: 0, v: 0 }
  let settleTo: number | undefined
  let frame = 0
  let lastFrame = 0
  let groups: HTMLElement[] = []

  const active = () => frame !== 0

  function start() {
    groups = [...container.querySelectorAll<HTMLElement>('.ipe-toolbox__group')]
    container.classList.add('tbp-is-spinning')
    angle = { x: 0, v: 0 }
    settleTo = undefined
    lastFrame = performance.now()
    frame = requestAnimationFrame(tick)
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    for (const group of groups) {
      group.style.rotate = ''
      group.style.transformOrigin = ''
    }
    groups = []
    container.classList.remove('tbp-is-spinning')
  }

  function tick(now: number) {
    const dt = Math.min((now - lastFrame) / 1000, 1 / 30)
    lastFrame = now
    if (settleTo === undefined) {
      angle = { x: angle.x + angle.v * dt, v: angle.v * Math.exp(-dt / FRICTION) }
      if (Math.abs(angle.v) < SETTLE_SPEED) {
        settleTo = (angle.v >= 0 ? Math.ceil(angle.x / 360) : Math.floor(angle.x / 360)) * 360
      }
    } else {
      for (let i = 0; i < 4; i++) angle = step(angle, settleTo, dt / 4, SETTLE)
      if (Math.abs(angle.x - settleTo) < 0.5 && Math.abs(angle.v) < 5) return stop()
    }
    // The groups turn around the toggler's centre. Measured every frame from the layout (offsets
    // ignore the rotation), since the toolbox may land and change shape while it still spins.
    const cx = toggler.offsetLeft + toggler.offsetWidth / 2
    const cy = toggler.offsetTop + toggler.offsetHeight / 2
    for (const group of groups) {
      group.style.transformOrigin = `${cx - group.offsetLeft}px ${cy - group.offsetTop}px`
      group.style.rotate = `${angle.x}deg`
    }
    frame = requestAnimationFrame(tick)
  }

  return {
    active,
    /** A pointer move while the toggler is being dragged. */
    feed(event: PointerEvent) {
      const now = { t: event.timeStamp, x: event.clientX, y: event.clientY }
      const prev = last
      last = now
      if (!prev) return
      const dt = (now.t - prev.t) / 1000
      if (dt < 0.004) return
      const raw = { x: (now.x - prev.x) / dt, y: (now.y - prev.y) / dt }
      const before = velocity
      velocity = before ? { x: (before.x + raw.x) / 2, y: (before.y + raw.y) / 2 } : raw
      if (!before) return
      const speed = Math.hypot(velocity.x, velocity.y)
      const change = Math.hypot(velocity.x - before.x, velocity.y - before.y)
      curl += before.x * velocity.y - before.y * velocity.x

      if (!active()) {
        if (speed < SHAKE_SPEED) {
          // Slowing down drains the charge, and the turning gathered with it
          const left = Math.max(0, charge - dt)
          turn = charge ? (turn * left) / charge : 0
          charge = left
          return
        }
        const heading = Math.atan2(velocity.y, velocity.x) - Math.atan2(before.y, before.x)
        turn += Math.abs(Math.atan2(Math.sin(heading), Math.cos(heading)))
        charge += dt
        if (charge < CHARGE_TIME || turn < CHARGE_TURN) return
        start()
      }
      settleTo = undefined
      const sign = curl < 0 ? -1 : 1
      angle.v = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, angle.v + sign * GAIN * change))
    },
    /** The drag ended: the spin, if any, carries on until friction stops it. */
    release() {
      charge = 0
      turn = 0
      curl = 0
      last = undefined
      velocity = undefined
    },
    dispose: stop,
  }
}
