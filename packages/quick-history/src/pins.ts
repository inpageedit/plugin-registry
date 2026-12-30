import { el, svg } from './dom.js'

/** A row the pins can be put on */
interface Stop {
  revid: number
  date: string
  cell: HTMLElement
}
interface Spring {
  at: number
  to: number
  speed: number
}
interface Pin {
  el: HTMLElement
  stop: Stop
  x: Spring
  y: Spring
  isLifted: boolean
}
interface Drag {
  pin: Pin
  scroller: Element
  /** From the pointer to the tip of the pin, so grabbing does not move it */
  offset: number
  startX: number
  x: number
  y: number
}
interface PinLabels {
  newer: string
  older: string
}

/** Seconds per simulation step; longer ones make the springs unstable */
const STEP = 1 / 240
/** Distance to the edge of the scrolling area at which a dragged pin scrolls it */
const EDGE = 48
let ropes = 0

const spring = (at = 0): Spring => ({ at, to: at, speed: 0 })

function advance(spring: Spring, stiffness: number, damping: number, seconds: number) {
  spring.speed += ((spring.to - spring.at) * stiffness - spring.speed * damping) * seconds
  spring.at += spring.speed * seconds
}

const isMoving = ({ at, to, speed }: Spring) => Math.abs(to - at) > 0.1 || Math.abs(speed) > 1

function settle(spring: Spring) {
  spring.at = spring.to
  spring.speed = 0
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

function scrollerOf(element: Element): Element {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (
      node.scrollHeight > node.clientHeight &&
      /auto|scroll/.test(getComputedStyle(node).overflowY)
    )
      return node
  }
  return document.documentElement
}

/** A push pin whose tip is at 0,0 */
function createPin(): HTMLElement {
  const pin = el('span', 'ipe-quick-history__pin')
  pin.tabIndex = 0
  pin.setAttribute('role', 'slider')
  pin.setAttribute('aria-orientation', 'vertical')
  pin.append(
    svg('svg', { viewBox: '-6 -24 24 26', width: 24, height: 26, 'aria-hidden': 'true' }, [
      svg('ellipse', { class: 'ipe-quick-history__pin-shadow', cx: 3, cy: 0, rx: 5, ry: 1.6 }),
      svg('g', { class: 'ipe-quick-history__pin-body' }, [
        svg('path', { class: 'ipe-is-needle', d: 'M0 0V-8' }),
        svg('path', { class: 'ipe-is-dark', d: 'M-6 -8.5a6 2.6 0 0 0 12 0v-1.6h-12z' }),
        svg('ellipse', { cx: 0, cy: -10, rx: 6, ry: 2.6 }),
        svg('path', { class: 'ipe-is-dark', d: 'M-3 -10L-2.4 -17H2.4L3 -10a3 1.2 0 0 1 -6 0z' }),
        svg('path', { class: 'ipe-is-dark', d: 'M-5 -17a5 2.2 0 0 0 10 0v-1.8h-10z' }),
        svg('ellipse', { cx: 0, cy: -18.8, rx: 5, ry: 2.2 }),
        svg('ellipse', { class: 'ipe-is-shine', cx: -1.4, cy: -19.2, rx: 2, ry: 0.7 }),
      ]),
    ])
  )
  return pin
}

/**
 * Two pins joined by a rope, on a track beside the list: they choose the two revisions to compare.
 * Whichever is higher is the newer one, so a pair can never be the wrong way round.
 */
export function createPinBoard(
  list: HTMLElement,
  labels: PinLabels,
  onChange: (newer: number, older: number) => void
) {
  const stops: Stop[] = []
  /** Empty until there are two rows to put them on */
  let pins: Pin[] = []
  let lastMoved: Pin | undefined
  let drag: Drag | undefined
  /** Control point of the rope's curve, relative to the middle between the pins */
  const bend = { x: spring(), y: spring() }
  const still = matchMedia('(prefers-reduced-motion: reduce)')

  const gradientId = `ipe-quick-history-rope-${++ropes}`
  const gradient = svg('linearGradient', { id: gradientId, gradientUnits: 'userSpaceOnUse' }, [
    svg('stop', { class: 'ipe-is-newer', offset: 0 }),
    svg('stop', { class: 'ipe-is-older', offset: 1 }),
  ])
  const rope = svg('path', { stroke: `url(#${gradientId})` })
  const board = el('div', 'ipe-quick-history__board ipe-is-unpinned', list)
  board.append(
    svg('svg', { class: 'ipe-quick-history__rope', 'aria-hidden': 'true' }, [gradient, rope])
  )

  const otherOf = (pin: Pin) => pins[pin === pins[0] ? 1 : 0]!
  const byAge = () =>
    [...pins].sort((a, b) => stops.indexOf(a.stop) - stops.indexOf(b.stop)) as [Pin, Pin]
  // Offsets, unlike client rects, are not affected by the window's opening animation
  const positionOf = ({ cell }: Stop) => {
    const dot = cell.firstElementChild as HTMLElement
    return {
      x: dot.offsetLeft + dot.offsetWidth / 2,
      y: dot.offsetTop + dot.offsetHeight / 2,
    }
  }
  const slack = () => {
    const length = Math.abs(pins[0]!.y.at - pins[1]!.y.at)
    // Longer is tighter
    return still.matches ? 0 : -30 / (1 + length / 160)
  }

  const draw = () => {
    for (const pin of pins) {
      pin.el.style.translate = `${pin.x.at}px ${pin.y.at}px`
      const isLifted = pin === drag?.pin || Math.abs(pin.y.to - pin.y.at) > 4
      // Pushing the pin in plucks the rope
      if (pin.isLifted && !isLifted) bend.x.speed += 480
      pin.isLifted = isLifted
      pin.el.classList.toggle('ipe-is-lifted', isLifted)
    }
    const [a, b] = byAge()
    const x = (a.x.at + b.x.at) / 2 + bend.x.at
    const y = (a.y.at + b.y.at) / 2 + bend.y.at
    rope.setAttribute('d', `M${a.x.at} ${a.y.at}Q${x} ${y} ${b.x.at} ${b.y.at}`)
    gradient.setAttribute('x1', '0')
    gradient.setAttribute('x2', '0')
    gradient.setAttribute('y1', `${a.y.at}`)
    gradient.setAttribute('y2', `${b.y.at}`)
  }

  const simulate = (seconds: number) => {
    const length = Math.abs(pins[0]!.y.at - pins[1]!.y.at)
    const middle = (pins[0]!.y.at + pins[1]!.y.at) / 2
    if (drag) follow(drag, seconds)
    for (let left = seconds; left > 0; left -= STEP) {
      const step = Math.min(left, STEP)
      for (const pin of pins) {
        if (pin === drag?.pin) continue
        advance(pin.x, 420, 30, step)
        advance(pin.y, 420, 30, step)
      }
      advance(bend.x, 320, 6, step)
      advance(bend.y, 320, 6, step)
    }
    // The rope is slower than its ends: it stays behind, bulges when they close in and snaps
    // straight when they part
    const stretched = Math.abs(pins[0]!.y.at - pins[1]!.y.at) - length
    bend.x.to = slack()
    bend.x.speed += stretched * 5
    bend.x.at = clamp(bend.x.at, -44, 26)
    bend.y.at = clamp(bend.y.at + middle - (pins[0]!.y.at + pins[1]!.y.at) / 2, -60, 60)
  }

  let frame = 0
  let lastTime = 0
  const tick = (time: number) => {
    frame = 0
    // The window was closed, perhaps in the middle of a drag
    if (!board.isConnected) return
    // A tab in the background gets no frames for a while
    const seconds = clamp((time - lastTime) / 1000, 0, 0.05)
    lastTime = time
    if (still.matches) {
      if (drag) follow(drag, seconds)
      rest()
    } else simulate(seconds)
    draw()
    const springs = [...pins.flatMap(({ x, y }) => [x, y]), bend.x, bend.y]
    if (drag || springs.some(isMoving)) frame = requestAnimationFrame(tick)
  }
  const animate = () => {
    if (frame) return
    lastTime = performance.now()
    frame = requestAnimationFrame(tick)
  }

  /** Everything that is not held goes straight to where it belongs */
  const rest = () => {
    for (const pin of pins) if (pin !== drag?.pin) [pin.x, pin.y].forEach(settle)
    bend.x.to = slack()
    settle(bend.x)
    settle(bend.y)
  }

  const aim = () => {
    for (const pin of pins) {
      const { x, y } = positionOf(pin.stop)
      pin.x.to = x
      pin.y.to = y
    }
  }

  const show = () => {
    const [newer, older] = byAge()
    for (const pin of pins) {
      const isNewer = pin === newer
      pin.el.classList.toggle('ipe-is-newer', isNewer)
      pin.el.classList.toggle('ipe-is-older', !isNewer)
      pin.el.setAttribute('aria-label', isNewer ? labels.newer : labels.older)
      pin.el.setAttribute('aria-valuemin', '1')
      pin.el.setAttribute('aria-valuemax', `${stops.length}`)
      pin.el.setAttribute('aria-valuenow', `${stops.indexOf(pin.stop) + 1}`)
      pin.el.setAttribute('aria-valuetext', pin.stop.date)
    }
    for (const stop of stops) {
      const { classList } = stop.cell.parentElement!
      classList.toggle('ipe-is-newer', stop === newer.stop)
      classList.toggle('ipe-is-older', stop === older.stop)
    }
    onChange(newer.stop.revid, older.stop.revid)
  }

  const move = (pin: Pin, stop: Stop | undefined) => {
    if (!stop || pins.some((pin) => pin.stop === stop)) return
    pin.stop = stop
    lastMoved = pin
    aim()
    show()
    animate()
  }

  const follow = ({ pin, scroller, offset, startX, x, y }: Drag, seconds: number) => {
    const view = scroller.getBoundingClientRect()
    const top = Math.max(view.top, 0) + EDGE
    const bottom = Math.min(view.bottom, innerHeight) - EDGE
    const beyond = Math.min(y - top, 0) + Math.max(y - bottom, 0)
    if (beyond) scroller.scrollTop += clamp(beyond, -EDGE, EDGE) * 12 * seconds

    const free = stops.filter((stop) => stop !== otherOf(pin).stop)
    const tip = clamp(
      y + offset - board.getBoundingClientRect().top,
      positionOf(stops[0]!).y,
      positionOf(stops.at(-1)!).y
    )
    pin.y.at = tip
    // Sideways it only gives a little
    pin.x.at = pin.x.to + 14 * Math.tanh((x - startX) / 60)
    pin.x.speed = pin.y.speed = 0
    // To the whole row, not to its dot, which sits near the top: the lower half counts as well
    const distance = ({ cell }: Stop) => {
      const { offsetTop, offsetHeight } = cell.parentElement!
      return Math.max(offsetTop - tip, tip - offsetTop - offsetHeight, 0)
    }
    move(
      pin,
      free.reduce((best, stop) => (distance(stop) < distance(best) ? stop : best))
    )
  }

  const putPin = (stop: Stop): Pin => {
    const pin: Pin = { el: createPin(), stop, x: spring(), y: spring(), isLifted: false }
    pin.el.addEventListener('pointerdown', (event) => {
      if (event.button || drag) return
      pin.el.setPointerCapture(event.pointerId)
      drag = {
        pin,
        scroller: scrollerOf(board),
        offset: board.getBoundingClientRect().top + pin.y.at - event.clientY,
        startX: event.clientX,
        x: event.clientX,
        y: event.clientY,
      }
      animate()
    })
    pin.el.addEventListener('pointermove', (event) => {
      if (drag?.pin === pin) Object.assign(drag, { x: event.clientX, y: event.clientY })
    })
    pin.el.addEventListener('lostpointercapture', () => {
      if (drag?.pin === pin) drag = undefined
    })
    pin.el.addEventListener('keydown', (event) => {
      const direction = { ArrowUp: -1, ArrowDown: 1 }[event.key]
      if (!direction) return
      event.preventDefault()
      let index = stops.indexOf(pin.stop) + direction
      if (stops[index] === otherOf(pin).stop) index += direction
      move(pin, stops[index])
      pin.stop.cell.parentElement!.scrollIntoView({ block: 'nearest' })
    })
    board.append(pin.el)
    return pin
  }

  // Rows change their height with the window's width and when tag names arrive
  new ResizeObserver(() => {
    if (!pins.length) return
    aim()
    rest()
    draw()
  }).observe(list)

  return {
    el: board,
    /** The cell a row starts with. Without a revision it stays empty: the pins skip that row. */
    createCell(revision?: { revid: number; date: string }): HTMLElement {
      const cell = el('div', 'ipe-quick-history__pick')
      if (!revision) return cell
      const stop = { ...revision, cell }
      stops.push(stop)
      cell.append(el('span', 'ipe-quick-history__dot'))
      // The pin that was not moved last: two clicks choose exactly the two rows clicked
      cell.addEventListener('click', () => pins.length && move(otherOf(lastMoved!), stop))
      return cell
    },
    /** Call after adding rows to the list */
    update() {
      if (!pins.length) {
        const [newer, older] = stops
        if (!newer || !older) return
        // As on MediaWiki's history page: the latest change is one click away
        pins = [putPin(newer), putPin(older)]
        lastMoved = pins[0]
        board.classList.remove('ipe-is-unpinned')
        aim()
        rest()
        draw()
      }
      show()
    },
  }
}
