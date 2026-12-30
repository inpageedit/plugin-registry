import { type Direction, type Group, type Spring, springEasing } from './motion.js'

/** How long a button is held before it lifts (ms). */
const HOLD = 500
/** Movement (px) that calls the hold off: a finger is never quite still. */
const SLOP = 8
/** How much closer (px) another place must be before the button heads there, so it does not flicker. */
const STICK = 6
/** One turn of the lifted button's icon (ms). */
const TURN = 4000
/** Underdamped on purpose: the buttons make way with a wobble. */
const BOUNCE: Spring = { stiffness: 300, damping: 16 }
const BOUNCE_TIME = 600

/** A place in a group, counted from the toggler: 0 is the button next to it. */
export interface Place {
  group: Group
  rank: number
}

interface Point {
  x: number
  y: number
}

interface Options {
  /** Which way each group runs away from the toggler now */
  directions(): Record<Group, Direction>
  /** The toolbox itself is moving */
  busy(): boolean
  reducedMotion(): boolean
  /** Put the button there; the toolbox then renders its new order */
  drop(id: string, place: Place): void
}

/**
 * Hold a button of the toolbox, then drag it to another place in either group.
 *
 * The buttons belong to core's renderer, so none is moved in the DOM: a copy follows the pointer,
 * the others are only translated, and the real order changes once, on drop.
 */
export function createSorter(container: HTMLElement, options: Options) {
  let held:
    { pointer: number; item: HTMLElement; at: Point; from: Point; timer: number } | undefined
  let lifted: ReturnType<typeof lift> | undefined
  let swallowClick = false

  /** Centre of a child of the toolbox, from the toolbox's own origin and without any transform. */
  function centre(el: HTMLElement): Point {
    let x = el.offsetWidth / 2
    let y = el.offsetHeight / 2
    for (let at = el; at !== container; at = at.offsetParent as HTMLElement) {
      x += at.offsetLeft
      y += at.offsetTop
    }
    return { x, y }
  }

  /** Where the first button of an empty group would sit: put one there for a moment. */
  function centreOfFirst(list: HTMLElement, like: HTMLElement) {
    const probe = like.cloneNode() as HTMLElement
    probe.style.width = `${like.offsetWidth}px`
    probe.style.height = `${like.offsetHeight}px`
    list.append(probe)
    const at = centre(probe)
    probe.remove()
    return at
  }

  function lift(pointer: number, item: HTMLElement, at: Point) {
    const directions = options.directions()
    const em = parseFloat(getComputedStyle(container).fontSize)
    const groups = (['group1', 'group2'] as const).map((group) => {
      const list = container.querySelector<HTMLElement>(`.ipe-toolbox__group--${group}`)!
      // The last button of a group is the one next to the toggler
      const items = [...list.querySelectorAll<HTMLElement>('.ipe-toolbox__item')].reverse()
      const dir = directions[group]
      const first = items[0] ? centre(items[0]) : centreOfFirst(list, item)
      return { group, dir, first, items }
    })
    const pitch = item.offsetWidth + 0.5 * em
    const home = groups.find((g) => g.items.includes(item))!
    const origin: Place = { group: home.group, rank: home.items.indexOf(item) }
    const others = groups.map((g) => ({ ...g, items: g.items.filter((el) => el !== item) }))
    const spot = ({ group, rank }: Place): Point => {
      const { first, dir } = groups.find((g) => g.group === group)!
      return { x: first.x + dir.x * rank * pitch, y: first.y + dir.y * rank * pitch }
    }

    const button = item.querySelector<HTMLElement>('.ipe-toolbox-btn')!
    const style = getComputedStyle(button)
    const color = style.getPropertyValue('--ipe-toolbox-btn-color')

    const slot = document.createElement('div')
    slot.className = 'tbp-slot'
    slot.style.setProperty('--ipe-toolbox-btn-color', color)

    // Only the icon turns. Its pressed-in shadow sits on the layer around it, or it would turn too.
    const copy = document.createElement('div')
    copy.className = 'tbp-lifted'
    const face = document.createElement('span')
    face.className = 'ipe-toolbox-btn'
    face.style.setProperty('--ipe-toolbox-btn-color', color)
    face.style.color = style.color
    const shade = document.createElement('span')
    shade.className = 'tbp-lifted__shade'
    const icon = document.createElement('span')
    icon.className = 'tbp-lifted__icon'
    icon.append(...[...button.childNodes].map((node) => node.cloneNode(true)))
    shade.append(icon)
    face.append(shade)
    copy.append(face)

    const box = container.getBoundingClientRect()
    const start = centre(item)
    const grab = { x: at.x - box.left - start.x, y: at.y - box.top - start.y }
    let now = start
    let place = origin

    const easing = springEasing(BOUNCE, BOUNCE_TIME / 1000, 40)
    container.style.setProperty('--tbp-bounce', `${BOUNCE_TIME}ms ${easing}`)
    container.classList.add('tbp-is-sorting')
    item.classList.add('tbp-is-away')
    container.append(slot, copy)
    container.setPointerCapture(pointer)
    const still = options.reducedMotion()
    const turning = still
      ? undefined
      : icon.animate([{ rotate: '0deg' }, { rotate: '360deg' }], {
          duration: TURN,
          iterations: Infinity,
        })

    const px = (p: Point) => `${p.x}px ${p.y}px`
    function arrange() {
      slot.style.translate = px(spot(place))
      for (const { group, items } of others) {
        items.forEach((el, i) => {
          const rank = group === place.group && i >= place.rank ? i + 1 : i
          const to = spot({ group, rank })
          const from = centre(el)
          el.style.translate = `${to.x - from.x}px ${to.y - from.y}px`
        })
      }
    }

    function move(to: Point) {
      now = { x: to.x - box.left - grab.x, y: to.y - box.top - grab.y }
      copy.style.translate = px(now)
      const distance = (p: Place) => Math.hypot(spot(p).x - now.x, spot(p).y - now.y)
      const [best] = others
        .map(({ group, dir, first, items }) => {
          const along = ((now.x - first.x) * dir.x + (now.y - first.y) * dir.y) / pitch
          return { group, rank: Math.min(Math.max(Math.round(along), 0), items.length) }
        })
        .sort((a, b) => distance(a) - distance(b))
      if (!best || distance(best) + STICK > distance(place)) return
      place = best
      arrange()
    }

    /** Take everything back at once: the real buttons already sit where the translated ones were. */
    function clear() {
      const items = [...container.querySelectorAll<HTMLElement>('.ipe-toolbox__item')]
      for (const el of items) {
        el.style.transition = 'none'
        el.style.translate = ''
      }
      item.classList.remove('tbp-is-away')
      container.classList.remove('tbp-is-sorting')
      container.style.removeProperty('--tbp-bounce')
      slot.remove()
      copy.remove()
      void container.offsetWidth
      for (const el of items) el.style.transition = ''
    }

    async function land(cancelled: boolean) {
      if (cancelled) {
        place = origin
        arrange()
      }
      copy.classList.add('tbp-lifted--landing')
      if (turning) {
        const angle = ((Number(turning.currentTime) % TURN) / TURN) * 360
        turning.cancel()
        icon.animate([{ rotate: `${angle}deg` }, { rotate: angle > 180 ? '360deg' : '0deg' }], {
          duration: BOUNCE_TIME / 2,
          easing: 'ease-out',
          fill: 'forwards',
        })
        await copy.animate([{ translate: px(now) }, { translate: px(spot(place)) }], {
          duration: BOUNCE_TIME,
          easing,
          fill: 'forwards',
        }).finished
      }
      if (place.group === origin.group && place.rank === origin.rank) return
      // Clear in the same frame as the new order renders, or the buttons jump back for a moment
      await new Promise<void>((resolve) => {
        const rendered = new MutationObserver(() => done())
        const timer = setTimeout(() => done(), 500)
        const done = () => {
          clearTimeout(timer)
          rendered.disconnect()
          resolve()
        }
        rendered.observe(container, { childList: true, subtree: true })
        options.drop(item.dataset.id!, place)
      })
    }

    arrange()
    move(at)
    return { pointer, landing: false, move, land, clear }
  }

  function letGo() {
    clearTimeout(held?.timer)
    held = undefined
  }

  function onPointerDown(event: PointerEvent) {
    swallowClick = false
    if (event.button !== 0 || held || lifted || options.busy()) return
    const item = (event.target as Element).closest<HTMLElement>('.ipe-toolbox__item')
    if (!item) return
    const at = { x: event.clientX, y: event.clientY }
    held = {
      pointer: event.pointerId,
      item,
      at,
      from: at,
      timer: window.setTimeout(() => {
        const { pointer, item, at } = held!
        letGo()
        if (item.isConnected && !options.busy()) lifted = lift(pointer, item, at)
      }, HOLD),
    }
  }

  function onPointerMove(event: PointerEvent) {
    const at = { x: event.clientX, y: event.clientY }
    if (held?.pointer === event.pointerId) {
      held.at = at
      if (Math.hypot(at.x - held.from.x, at.y - held.from.y) > SLOP) letGo()
    } else if (lifted?.pointer === event.pointerId && !lifted.landing) lifted.move(at)
  }

  function onPointerUp(event: PointerEvent) {
    if (held?.pointer === event.pointerId) letGo()
    if (lifted?.pointer !== event.pointerId || lifted.landing) return
    const { land, clear } = lifted
    lifted.landing = true
    swallowClick = true
    void land(event.type === 'pointercancel').finally(() => {
      clear()
      lifted = undefined
    })
  }

  // The click that ends a drag must not press the button. A keyboard click (detail 0) always counts.
  function onClick(event: MouseEvent) {
    if (!swallowClick || !event.detail) return
    swallowClick = false
    event.stopPropagation()
    event.preventDefault()
  }

  // Holding a finger down asks for the context menu on Android
  function onContextMenu(event: Event) {
    if (held || lifted) event.preventDefault()
  }

  container.addEventListener('pointerdown', onPointerDown)
  container.addEventListener('click', onClick, true)
  container.addEventListener('contextmenu', onContextMenu)
  addEventListener('pointermove', onPointerMove)
  addEventListener('pointerup', onPointerUp)
  addEventListener('pointercancel', onPointerUp)

  return {
    active: () => !!lifted,
    dispose() {
      letGo()
      lifted?.clear()
      lifted = undefined
      container.removeEventListener('pointerdown', onPointerDown)
      container.removeEventListener('click', onClick, true)
      container.removeEventListener('contextmenu', onContextMenu)
      removeEventListener('pointermove', onPointerMove)
      removeEventListener('pointerup', onPointerUp)
      removeEventListener('pointercancel', onPointerUp)
    },
  }
}
