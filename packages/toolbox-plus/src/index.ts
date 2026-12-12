import type { InPageEdit } from '@inpageedit/core'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import {
  type Axis,
  type Corner,
  DRAG,
  type Group,
  moveButton,
  nearestCorner,
  type Placement,
  settled,
  SNAP,
  type Spring,
  springEasing,
  squash,
  step,
} from './motion.js'
import './style.css'

const NS = 'toolboxPlus'
const CORNERS: Corner[] = ['bottom-right', 'bottom-left', 'top-right', 'top-left']
const DEFAULT_OFFSET = 32
/** Closest the toggler may sit to the edge of the screen (px). */
const EDGE = 8
/** Pointer speed (px/s) over the last moments of a drag that counts as a fling into a corner. */
const FLING_SPEED = 2500
/** The pointer trail (ms) that a fling's speed is measured over. */
const FLING_WINDOW = 80
/** Pointer travel (px) before a press on the toggler becomes a drag instead of a click. */
const DRAG_THRESHOLD = 5

// `toolbox.buttons()` / `arrange()` arrive with the core release after 1.0.1.
interface ToolboxArrange {
  buttons(): { id: string; group: Group; index?: number; tooltip: string }[]
  arrange(id: string, place: { group?: Group; index?: number }): () => void
}

export default {
  name: 'toolbox-plus',
  inject: ['toolbox', 'preferences', 'i18n'],
  apply(ctx: InPageEdit) {
    const toolbox = ctx.toolbox as typeof ctx.toolbox & ToolboxArrange
    ctx.i18n.define(NS, { en, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const prefs = ctx.preferences.define(NS, {
      schema: ctx.Schema.object({
        corner: ctx.Schema.union(CORNERS).default('bottom-right'),
        // Distance (px) of the toolbox from the two edges of its corner; 32 = the default 2em.
        offsetX: ctx.Schema.natural().default(DEFAULT_OFFSET),
        offsetY: ctx.Schema.natural().default(DEFAULT_OFFSET),
        order: ctx.Schema.array(
          ctx.Schema.object({
            id: ctx.Schema.string().required(),
            group: ctx.Schema.union(['group1', 'group2'] as const).required(),
          })
        ).default([]),
      }),
      form: {
        category: 'general',
        index: -69,
        title: '.title',
        description: '.description',
        fields: [
          {
            key: 'corner',
            type: 'select',
            label: '.corner',
            optionLabels: Object.fromEntries(CORNERS.map((c) => [c, `.corners.${c}`])),
          },
        ],
      },
    })

    // ---- Button order -------------------------------------------------------------------
    let arranged: (() => void)[] = []
    function applyOrder(order: readonly Placement[]) {
      for (const undo of arranged) undo()
      const count = { group1: 0, group2: 0 }
      // Saved buttons go first, in the saved order; the rest keep their own order after them.
      arranged = order.map(({ id, group }) => toolbox.arrange(id, { group, index: -1e6 + count[group]++ }))
    }
    ctx.effect(() => () => {
      for (const undo of arranged) undo()
    })

    // ---- Corner and dragging ------------------------------------------------------------
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const easing = springEasing(SNAP)
    let container: HTMLElement | undefined
    let toggler: HTMLElement | undefined
    let corner = prefs.get('corner')
    let place = { x: prefs.get('offsetX'), y: prefs.get('offsetY') }

    function setPlace(root: HTMLElement) {
      root.dataset.tbpCorner = corner
      root.style.setProperty('--tbp-x', `${place.x}px`)
      root.style.setProperty('--tbp-y', `${place.y}px`)
    }
    // Toggler's visual top-left (viewport px) while it moves on its own; undefined at rest.
    let motion: { x: Axis; y: Axis; target: { x: number; y: number }; spring: Spring } | undefined
    let frame = 0
    let last = 0

    /** Where the toggler sits in the current corner, without our transform. */
    function restPosition() {
      const keep = container!.style.translate
      container!.style.translate = ''
      const rect = toggler!.getBoundingClientRect()
      container!.style.translate = keep
      return { x: rect.left, y: rect.top }
    }

    function paint() {
      if (!motion) return
      const rest = restPosition()
      container!.style.translate = `${motion.x.x - rest.x}px ${motion.y.x - rest.y}px`
      toggler!.style.transform = squash(motion.x.v, motion.y.v)
    }

    function tick(now: number) {
      frame = 0
      if (!motion) return
      // Cap the step: a backgrounded tab resumes with a huge dt that would fling the spring.
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      for (let i = 0; i < 4; i++) {
        motion.x = step(motion.x, motion.target.x, dt / 4, motion.spring)
        motion.y = step(motion.y, motion.target.y, dt / 4, motion.spring)
      }
      if (motion.spring === SNAP && settled(motion.x, motion.target.x) && settled(motion.y, motion.target.y)) {
        rest()
        return
      }
      paint()
      frame = requestAnimationFrame(tick)
    }

    function animate() {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    function rest() {
      cancelAnimationFrame(frame)
      frame = 0
      motion = undefined
      container!.style.translate = ''
      toggler!.style.transform = ''
      container!.classList.remove('tbp-is-moving')
    }

    /**
     * Settle at `offset` from the edges of corner `next`. The buttons that change sides glide over
     * with the same bounce (FLIP), and the toggler springs from wherever it is to its new place.
     */
    function landOn(next: Corner, offset: { x: number; y: number }) {
      const items = [...container!.querySelectorAll<HTMLElement>('.ipe-toolbox__item')]
      const from = toggler!.getBoundingClientRect()
      const before = new Map(items.map((el) => [el, relative(el, from)]))
      const start = motion ?? { x: { x: from.left, v: 0 }, y: { x: from.top, v: 0 } }

      corner = next
      place = offset
      setPlace(container!)
      if (prefs.get('corner') !== next) void prefs.set('corner', next)
      if (prefs.get('offsetX') !== offset.x) void prefs.set('offsetX', offset.x)
      if (prefs.get('offsetY') !== offset.y) void prefs.set('offsetY', offset.y)
      if (reduced.matches) return rest()

      const target = restPosition()
      motion = { x: start.x, y: start.y, target, spring: SNAP }
      container!.classList.add('tbp-is-moving')
      paint()
      const to = toggler!.getBoundingClientRect()
      for (const el of items) {
        const a = before.get(el)!
        const b = relative(el, to)
        const dx = a.x - b.x
        const dy = a.y - b.y
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue
        el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 700, easing })
      }
      animate()
    }

    /** A button's position relative to the toggler. */
    function relative(el: HTMLElement, anchor: DOMRect) {
      const rect = el.getBoundingClientRect()
      return { x: rect.left - anchor.left, y: rect.top - anchor.top }
    }

    let press:
      | {
          id: number
          x: number
          y: number
          grabX: number
          grabY: number
          dragging: boolean
          /** Where the pointer puts the toggler's top-left now */
          target: { x: number; y: number }
          trail: { t: number; x: number; y: number }[]
        }
      | undefined
    let swallowClick = false

    function onPointerDown(event: PointerEvent) {
      if (event.button !== 0 || !toggler?.contains(event.target as Node)) return
      const rect = toggler.getBoundingClientRect()
      press = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        grabX: event.clientX - rect.left,
        grabY: event.clientY - rect.top,
        dragging: false,
        target: { x: rect.left, y: rect.top },
        trail: [],
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (!press || event.pointerId !== press.id) return
      if (!press.dragging) {
        if (Math.hypot(event.clientX - press.x, event.clientY - press.y) < DRAG_THRESHOLD) return
        press.dragging = true
        toggler!.setPointerCapture(event.pointerId)
        const rect = toggler!.getBoundingClientRect()
        motion = {
          x: motion?.x ?? { x: rect.left, v: 0 },
          y: motion?.y ?? { x: rect.top, v: 0 },
          target: { x: rect.left, y: rect.top },
          spring: DRAG,
        }
        motion.spring = DRAG
        container!.classList.add('tbp-is-moving', 'tbp-is-dragging')
      }
      press.target = { x: event.clientX - press.grabX, y: event.clientY - press.grabY }
      motion!.target = press.target
      press.trail.push({ t: event.timeStamp, x: event.clientX, y: event.clientY })
      while (press.trail.length > 2 && event.timeStamp - press.trail[0]!.t > FLING_WINDOW) press.trail.shift()
      if (reduced.matches) {
        motion!.x = { x: motion!.target.x, v: 0 }
        motion!.y = { x: motion!.target.y, v: 0 }
        paint()
      } else animate()
    }

    function onPointerUp(event: PointerEvent) {
      if (!press || event.pointerId !== press.id) return
      const ended = press
      trail = ended.trail
      press = undefined
      container!.classList.remove('tbp-is-dragging')
      if (!ended.dragging) return
      swallowClick = true
      const rect = toggler!.getBoundingClientRect()
      const fling = flingVelocity(event.timeStamp)
      let x: number
      let y: number
      if (fling && Math.hypot(fling.vx, fling.vy) >= FLING_SPEED) {
        // A hard fling sticks it into the corner it was thrown at. An axis the throw hardly moves along
        // (under 35% of the speed) keeps the side it is on, so a throw to the right stays up or down.
        const speed = Math.hypot(fling.vx, fling.vy)
        const right = Math.abs(fling.vx) > speed * 0.35 ? fling.vx > 0 : rect.left + rect.width / 2 > innerWidth / 2
        const down = Math.abs(fling.vy) > speed * 0.35 ? fling.vy > 0 : rect.top + rect.height / 2 > innerHeight / 2
        x = right ? innerWidth - rect.width - EDGE : EDGE
        y = down ? innerHeight - rect.height - EDGE : EDGE
      } else {
        // Otherwise it stays where the pointer left it, kept on screen.
        x = clamp(ended.target.x, EDGE, innerWidth - rect.width - EDGE)
        y = clamp(ended.target.y, EDGE, innerHeight - rect.height - EDGE)
      }
      const next = nearestCorner(x + rect.width / 2, y + rect.height / 2, innerWidth, innerHeight)
      const left = next.endsWith('left')
      const top = next.startsWith('top')
      landOn(next, {
        x: Math.round(left ? x : innerWidth - x - rect.width),
        y: Math.round(top ? y : innerHeight - y - rect.height),
      })
    }

    /** Pointer velocity (px/s) over the trail; none if the pointer paused before letting go. */
    let trail: { t: number; x: number; y: number }[] = []
    function flingVelocity(now: number) {
      const recent = trail.filter((p) => now - p.t <= FLING_WINDOW)
      if (recent.length < 2) return
      const a = recent[0]!
      const b = recent.at(-1)!
      const dt = (b.t - a.t) / 1000
      if (dt <= 0) return
      return { vx: (b.x - a.x) / dt, vy: (b.y - a.y) / dt }
    }

    function clamp(value: number, min: number, max: number) {
      return Math.min(Math.max(value, min), Math.max(min, max))
    }

    // The click that ends a drag must not toggle the toolbox. Capturing on the container stops it
    // before it reaches the toggler and Solid's delegated handler on the document.
    function onClick(event: MouseEvent) {
      if (!swallowClick) return
      swallowClick = false
      event.stopPropagation()
      event.preventDefault()
    }

    function attach(root: HTMLElement) {
      container = root
      toggler = root.querySelector<HTMLElement>('.ipe-toolbox__toggler') ?? undefined
      if (!toggler) return
      setPlace(root)
      root.addEventListener('pointerdown', onPointerDown)
      root.addEventListener('click', onClick, true)
      addEventListener('pointermove', onPointerMove)
      addEventListener('pointerup', onPointerUp)
      addEventListener('pointercancel', onPointerUp)
    }

    ctx.effect(() => {
      // The toolbox mounts its root synchronously; wait a frame in case it has not yet.
      const id = requestAnimationFrame(() => toolbox.container && attach(toolbox.container))
      return () => {
        cancelAnimationFrame(id)
        if (!container) return
        rest()
        delete container.dataset.tbpCorner
        container.style.removeProperty('--tbp-x')
        container.style.removeProperty('--tbp-y')
        container.removeEventListener('pointerdown', onPointerDown)
        container.removeEventListener('click', onClick, true)
        removeEventListener('pointermove', onPointerMove)
        removeEventListener('pointerup', onPointerUp)
        removeEventListener('pointercancel', onPointerUp)
      }
    })

    applyOrder(prefs.get('order'))
    prefs.watch('order', (order) => applyOrder(order ?? []))
    // Picking a corner in Preferences puts the toolbox at the default distance from it.
    prefs.watch('corner', (value) => {
      if (container && value && value !== corner) landOn(value, { x: DEFAULT_OFFSET, y: DEFAULT_OFFSET })
    })

    // ---- Order editor, below the form in Preferences ------------------------------------
    ctx.inject(['preferencesUI'], (ctx) => {
      ctx.preferencesUI.customPanel(NS, (root) => {
        const panel = document.createElement('div')
        panel.className = 'tbp-order'
        root.append(panel)

        function save(id: string, change: { delta?: number; group?: Group }) {
          const current = toolbox.buttons().map(({ id, group }) => ({ id, group }))
          void prefs.set('order', moveButton(prefs.get('order'), current, id, change)).then(render)
        }

        function render() {
          panel.replaceChildren()
          const heading = document.createElement('p')
          heading.className = 'tbp-order__hint'
          heading.textContent = ctx.$(`${NS}.orderHint`)
          panel.append(heading)
          const buttons = toolbox.buttons()
          for (const group of ['group1', 'group2'] as const) {
            const title = document.createElement('h4')
            title.textContent = ctx.$(`${NS}.groups.${group}`)
            const list = document.createElement('ol')
            const rows = buttons.filter((b) => b.group === group)
            rows.forEach((b, i) => {
              const li = document.createElement('li')
              const label = document.createElement('span')
              label.textContent = b.tooltip || b.id
              li.append(label)
              const action = (text: string, key: string, disabled: boolean, change: { delta?: number; group?: Group }) => {
                const btn = document.createElement('button')
                btn.type = 'button'
                btn.textContent = text
                btn.title = btn.ariaLabel = ctx.$(`${NS}.actions.${key}`)
                btn.disabled = disabled
                btn.addEventListener('click', () => save(b.id, change))
                li.append(btn)
              }
              action('↑', 'up', i === 0, { delta: -1 })
              action('↓', 'down', i === rows.length - 1, { delta: 1 })
              action('⇄', 'switch', false, { group: group === 'group1' ? 'group2' : 'group1' })
              list.append(li)
            })
            panel.append(title, list)
          }
          const reset = document.createElement('button')
          reset.type = 'button'
          reset.className = 'tbp-order__reset'
          reset.textContent = ctx.$(`${NS}.reset`)
          reset.disabled = !prefs.get('order').length
          reset.addEventListener('click', () => void prefs.set('order', []).then(render))
          panel.append(reset)
        }

        render()
        return () => panel.remove()
      })
    })
  },
}
