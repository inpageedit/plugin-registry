import type { InPageEdit } from '@inpageedit/core'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import {
  type Axis,
  type Corner,
  directionsOf,
  DRAG,
  fitsViewport,
  type Group,
  nearestCorner,
  placeAt,
  type Placement,
  type Row,
  rowsOf,
  settled,
  SNAP,
  type Spring,
  iconColorFor,
  springEasing,
  type Spread,
  spreadOf,
  step,
} from './motion.js'
import { createSorter } from './sort.js'
import { createSpinner } from './spinner.js'
import './style.css'

const NS = 'toolboxPlus'
/** The preference that keeps each group out while the toolbox is closed. */
const ALWAYS_SHOW = { group1: 'alwaysShowVertical', group2: 'alwaysShowHorizontal' } as const
const CORNERS: Corner[] = ['bottom-right', 'bottom-left', 'top-right', 'top-left']
const DEFAULT_OFFSET = 32
/** Closest the toggler may sit to the edge of the screen (px). */
const EDGE = 8
/** Pointer travel (px) before a press on the toggler becomes a drag instead of a click. */
const DRAG_THRESHOLD = 5

export default {
  name: 'toolbox-plus',
  inject: ['toolbox', 'preferences', 'i18n'],
  apply(ctx: InPageEdit) {
    const toolbox = ctx.toolbox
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
            name: ctx.Schema.string().default(''),
          }),
        ).default([]),
        // Button id -> colour (#rrggbb) the user picked
        colors: ctx.Schema.dict(ctx.Schema.string()).default({}),
        spread: ctx.Schema.boolean().default(false),
        alwaysShowVertical: ctx.Schema.boolean().default(false),
        alwaysShowHorizontal: ctx.Schema.boolean().default(false),
      }),
      // Button order, colours and the groups to always show are edited in a custom panel below.
      form: {
        category: 'general',
        index: -69,
        title: '.title',
        description: '.description',
        fields: [
          {
            key: 'spread',
            type: 'boolean',
            label: '.spread',
            help: { false: '.spreadHelp.off', true: '.spreadHelp.on' },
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
      arranged = order.map(({ id, group }) =>
        toolbox.arrange(id, { group, index: -1e6 + count[group]++ }),
      )
    }
    ctx.effect(() => () => {
      for (const undo of arranged) undo()
    })

    // ---- Corner and dragging ------------------------------------------------------------
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const easing = springEasing(SNAP)
    let container: HTMLElement | undefined
    let spinner: ReturnType<typeof createSpinner> | undefined
    let sorter: ReturnType<typeof createSorter> | undefined
    let toggler: HTMLElement | undefined
    let corner = prefs.get('corner')
    let place = { x: prefs.get('offsetX'), y: prefs.get('offsetY') }

    function setPlace(root: HTMLElement) {
      root.dataset.tbpCorner = corner
      root.style.setProperty('--tbp-x', `${place.x}px`)
      root.style.setProperty('--tbp-y', `${place.y}px`)
      const spread = prefs.get('spread') ? spreadHere() : undefined
      if (spread) root.dataset.tbpSpread = spread
      else delete root.dataset.tbpSpread
      updatePinnedGroups(root)
      for (const el of document.querySelectorAll<HTMLElement>('.tbp-layout__title'))
        el.textContent = groupTitle(el.dataset.group as Group)
    }

    /** A group's name with the way it runs now: spread out, both run along the same edge. */
    function groupTitle(group: Group) {
      const way = container?.dataset.tbpSpread ?? (group === 'group1' ? 'column' : 'row')
      return ctx.$(`${NS}.groups.${group}.${way}`)
    }

    /**
     * Pin each opted-in group independently, based on its actual rendered bounds after the
     * corner/spread layout is applied. Closed items are translated, but the group itself retains
     * its expanded dimensions. Ignore the temporary drag translation when checking the resting
     * position; the buttons may have different sizes due to skin styles or browser zoom.
     */
    function updatePinnedGroups(root: HTMLElement) {
      const wanted: Group[] = []
      if (prefs.get('alwaysShowVertical')) wanted.push('group1')
      if (prefs.get('alwaysShowHorizontal')) wanted.push('group2')
      const pinned: Group[] = []
      if (wanted.length) {
        const keep = root.style.translate
        root.style.translate = ''
        try {
          for (const group of wanted) {
            const el = root.querySelector<HTMLElement>(`.ipe-toolbox__group--${group}`)
            if (el && fitsViewport(el.getBoundingClientRect(), innerWidth, innerHeight, EDGE)) {
              pinned.push(group)
            }
          }
        } finally {
          root.style.translate = keep
        }
      }
      if (pinned.length) root.dataset.tbpPinned = pinned.join(' ')
      else delete root.dataset.tbpPinned
    }

    /** Whether the toolbox spreads out at its resting place; see {@link spreadOf}. */
    function spreadHere() {
      const at = restPosition()
      const size = toggler!.offsetWidth
      // A button is 2.25em with 0.5em between, and the group starts 0.375em off the toggler.
      const em = parseFloat(getComputedStyle(container!).fontSize)
      const length = (group: Group) => {
        const n = container!.querySelectorAll(
          `.ipe-toolbox__group--${group} > .ipe-toolbox__item`,
        ).length
        return n ? (n * 2.75 - 0.5 + 0.375) * em + EDGE : 0
      }
      return spreadOf(
        { left: at.x, top: at.y, right: at.x + size, bottom: at.y + size },
        innerWidth,
        innerHeight,
        { group1: length('group1'), group2: length('group2') },
      )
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
      if (
        motion.spring === SNAP &&
        settled(motion.x, motion.target.x) &&
        settled(motion.y, motion.target.y)
      ) {
        rest()
        relayout()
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
      container!.classList.remove('tbp-is-moving')
    }

    /**
     * Settle at `offset` from the edges of corner `next`: the toggler moves from wherever it is to
     * its new place, and the buttons that change sides move over with it (FLIP).
     */
    function landOn(next: Corner, offset: { x: number; y: number }) {
      const items = [...container!.querySelectorAll<HTMLElement>('.ipe-toolbox__item')]
      const from = toggler!.getBoundingClientRect()
      const before = new Map(items.map((el) => [el, relative(el, from)]))
      const start = motion ?? {
        x: { x: from.left, v: 0 },
        y: { x: from.top, v: 0 },
      }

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
      // A spinning toolbox has its buttons turned: their positions mean nothing to glide from
      if (!spinner?.active()) glide(before)
      animate()
    }

    /** Move the buttons from where they were around the toggler (`before`) to where they are now. */
    function glide(before: Map<HTMLElement, { x: number; y: number }>) {
      const to = toggler!.getBoundingClientRect()
      for (const [el, a] of before) {
        const b = relative(el, to)
        const dx = a.x - b.x
        const dy = a.y - b.y
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue
        el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], {
          duration: 400,
          easing,
        })
      }
    }

    /** Re-decide the spread in place: the window, the buttons or the option changed. */
    function relayout() {
      if (!container || !toggler || motion || sorter?.active()) return
      const was = container.dataset.tbpSpread
      const from = toggler.getBoundingClientRect()
      const items = [...container.querySelectorAll<HTMLElement>('.ipe-toolbox__item')]
      const before = new Map(items.map((el) => [el, relative(el, from)]))
      setPlace(container)
      if (container.dataset.tbpSpread !== was && !reduced.matches && !spinner?.active())
        glide(before)
    }
    const observer = new MutationObserver(relayout)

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
      press.target = {
        x: event.clientX - press.grabX,
        y: event.clientY - press.grabY,
      }
      motion!.target = press.target
      if (!reduced.matches) spinner?.feed(event)
      if (reduced.matches) {
        motion!.x = { x: motion!.target.x, v: 0 }
        motion!.y = { x: motion!.target.y, v: 0 }
        paint()
      } else animate()
    }

    function onPointerUp(event: PointerEvent) {
      if (!press || event.pointerId !== press.id) return
      const ended = press
      press = undefined
      spinner?.release()
      container!.classList.remove('tbp-is-dragging')
      if (!ended.dragging) return
      swallowClick = true
      // The toggler stays where the pointer left it, kept on screen. Its quadrant only decides which
      // way the buttons open; the place is saved from the two nearest edges, so the toggler keeps
      // its distance from them when the window is resized.
      const rect = toggler!.getBoundingClientRect()
      const x = clamp(ended.target.x, EDGE, innerWidth - rect.width - EDGE)
      const y = clamp(ended.target.y, EDGE, innerHeight - rect.height - EDGE)
      const next = nearestCorner(x + rect.width / 2, y + rect.height / 2, innerWidth, innerHeight)
      landOn(next, {
        x: Math.round(next.endsWith('left') ? x : innerWidth - x - rect.width),
        y: Math.round(next.startsWith('top') ? y : innerHeight - y - rect.height),
      })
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
      spinner = createSpinner(root, toggler)
      sorter = createSorter(root, {
        directions: () => directionsOf(corner, root.dataset.tbpSpread as Spread | undefined),
        busy: () => !!motion || !!spinner?.active(),
        reducedMotion: () => reduced.matches,
        drop(id, { group, rank }) {
          const current = toolbox
            .buttons()
            .map(({ id, group, tooltip }) => ({ id, group, name: tooltip }))
          void prefs.set('order', placeAt(prefs.get('order'), current, id, group, rank))
        },
      })
      setPlace(root)
      observer.observe(root, { childList: true, subtree: true })
      addEventListener('resize', relayout)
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
        spinner?.dispose()
        sorter?.dispose()
        observer.disconnect()
        removeEventListener('resize', relayout)
        delete container.dataset.tbpCorner
        delete container.dataset.tbpSpread
        delete container.dataset.tbpPinned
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
    prefs.watch('spread', relayout)
    prefs.watch('alwaysShowVertical', relayout)
    prefs.watch('alwaysShowHorizontal', relayout)

    // ---- Colours --------------------------------------------------------------------------
    // Core colours a button through --ipe-toolbox-btn-color on its id; the user's pick wins over
    // the plugin's own rule whatever its specificity. The icon turns black on a light pick.
    const colorStyle = document.createElement('style')
    document.head.append(colorStyle)
    ctx.effect(() => () => colorStyle.remove())
    function applyColors(colors: Record<string, string>) {
      colorStyle.textContent = Object.entries(colors)
        .map(
          ([id, color]) =>
            `#ipe-edit-toolbox .ipe-toolbox-btn[data-id="${CSS.escape(id)}"] { --ipe-toolbox-btn-color: ${color} !important; color: ${iconColorFor(color)} !important; }`,
        )
        .join('\n')
    }
    // Schemastery types a dict of strings loosely
    const colorsOf = () => prefs.get('colors') as Record<string, string>
    applyColors(colorsOf())
    prefs.watch('colors', () => applyColors(colorsOf()))

    // ---- Layout editor, below the form in Preferences -------------------------------------
    ctx.inject(['preferencesUI'], (ctx) => {
      ctx.preferencesUI.customPanel(NS, (root) => {
        const panel = document.createElement('div')
        panel.className = 'tbp-layout'
        root.append(panel)

        const liveButton = (id: string) =>
          container?.querySelector<HTMLElement>(`.ipe-toolbox-btn[data-id="${CSS.escape(id)}"]`)

        function row(item: Row) {
          const el = document.createElement('div')
          el.className = 'tbp-row'
          el.classList.toggle('tbp-row--missing', !item.loaded)
          el.dataset.id = item.id
          el.dataset.name = item.name ?? ''

          const handle = document.createElement('span')
          handle.className = 'tbp-row__handle'
          handle.textContent = '⠿'
          handle.title = ctx.$(`${NS}.drag`)
          handle.addEventListener('pointerdown', (event) => startSort(event, el))

          const icon = document.createElement('span')
          icon.className = 'tbp-row__icon'
          const live = item.loaded ? liveButton(item.id) : undefined
          if (live) {
            icon.append(...[...live.childNodes].map((node) => node.cloneNode(true)))
            icon.style.setProperty(
              '--ipe-toolbox-btn-color',
              getComputedStyle(live).getPropertyValue('--ipe-toolbox-btn-color'),
            )
          }

          const name = document.createElement('span')
          name.className = 'tbp-row__name'
          name.textContent = item.name || item.id

          el.append(handle, icon, name)
          if (live) {
            const picker = document.createElement('input')
            picker.type = 'color'
            picker.title = picker.ariaLabel = ctx.$(`${NS}.color`)
            picker.value = toHex(getComputedStyle(live).getPropertyValue('--ipe-toolbox-btn-color'))
            const custom = colorsOf()[item.id]
            if (custom) icon.style.color = iconColorFor(custom)
            picker.addEventListener('input', () => {
              icon.style.setProperty('--ipe-toolbox-btn-color', picker.value)
              icon.style.color = iconColorFor(picker.value)
              restore.hidden = false
              void prefs.set('colors', { ...colorsOf(), [item.id]: picker.value })
            })
            // Back to the colour the button's plugin gives it
            const restore = document.createElement('button')
            restore.type = 'button'
            restore.className = 'tbp-row__restore'
            restore.textContent = '↺'
            restore.title = restore.ariaLabel = ctx.$(`${NS}.restoreColor`)
            restore.hidden = !custom
            restore.addEventListener('click', () => {
              const { [item.id]: _, ...colors } = colorsOf()
              void prefs.set('colors', colors).then(render)
            })
            el.append(restore, picker)
          } else {
            const tag = document.createElement('span')
            tag.className = 'tbp-row__tag'
            tag.textContent = ctx.$(`${NS}.notLoaded`)
            const forget = document.createElement('button')
            forget.type = 'button'
            forget.className = 'tbp-row__forget'
            forget.textContent = ctx.$(`${NS}.forget`)
            forget.addEventListener('click', () => {
              const { [item.id]: _, ...colors } = colorsOf()
              void Promise.all([
                prefs.set(
                  'order',
                  prefs.get('order').filter((p) => p.id !== item.id),
                ),
                prefs.set('colors', colors),
              ]).then(render)
            })
            el.append(tag, forget)
          }
          return el
        }

        function render() {
          panel.replaceChildren()
          const hint = document.createElement('p')
          hint.className = 'tbp-layout__hint'
          hint.textContent = ctx.$(`${NS}.orderHint`)
          const columns = document.createElement('div')
          columns.className = 'tbp-layout__columns'
          const current = toolbox
            .buttons()
            .map(({ id, group, tooltip }) => ({ id, group, name: tooltip }))
          for (const group of ['group1', 'group2'] as const) {
            const column = document.createElement('div')
            const title = document.createElement('h4')
            title.className = 'tbp-layout__title'
            title.dataset.group = group
            title.textContent = groupTitle(group)
            const show = document.createElement('input')
            show.type = 'checkbox'
            show.checked = prefs.get(ALWAYS_SHOW[group])
            show.addEventListener('change', () => void prefs.set(ALWAYS_SHOW[group], show.checked))
            const label = document.createElement('label')
            label.className = 'tbp-layout__always'
            label.append(show, ctx.$(`${NS}.alwaysShow`))
            const head = document.createElement('div')
            head.className = 'tbp-layout__head'
            head.append(title, label)
            const list = document.createElement('div')
            list.className = 'tbp-layout__list'
            list.dataset.group = group
            list.append(...rowsOf(prefs.get('order'), current, group).map(row))
            column.append(head, list)
            columns.append(column)
          }
          const reset = document.createElement('button')
          reset.type = 'button'
          reset.className = 'ipe-modal-btn tbp-layout__reset'
          reset.textContent = ctx.$(`${NS}.reset`)
          reset.addEventListener('click', () => {
            if (container) landOn('bottom-right', { x: DEFAULT_OFFSET, y: DEFAULT_OFFSET })
            void Promise.all([
              prefs.set('order', []),
              prefs.set('colors', {}),
              prefs.set('alwaysShowVertical', false),
              prefs.set('alwaysShowHorizontal', false),
            ]).then(render)
          })
          panel.append(hint, columns, reset)
        }

        /** Save what the lists show now: every row in its list's group, top to bottom. */
        function saveRows() {
          const order: Required<Placement>[] = []
          for (const list of panel.querySelectorAll<HTMLElement>('.tbp-layout__list')) {
            for (const el of list.querySelectorAll<HTMLElement>('.tbp-row')) {
              order.push({
                id: el.dataset.id!,
                group: list.dataset.group as Group,
                name: el.dataset.name ?? '',
              })
            }
          }
          void prefs.set('order', order)
        }

        // Pointer events rather than HTML drag and drop, which touch screens do not fire.
        function startSort(event: PointerEvent, el: HTMLElement) {
          if (event.button !== 0) return
          event.preventDefault()
          const rect = el.getBoundingClientRect()
          const grabY = event.clientY - rect.top
          const grabX = event.clientX - rect.left
          const lifted = el.cloneNode(true) as HTMLElement
          lifted.classList.add('tbp-row--lifted')
          lifted.style.width = `${rect.width}px`
          document.body.append(lifted)
          el.classList.add('tbp-row--ghost')
          const lists = [...panel.querySelectorAll<HTMLElement>('.tbp-layout__list')]

          const move = (e: PointerEvent) => {
            lifted.style.left = `${e.clientX - grabX}px`
            lifted.style.top = `${e.clientY - grabY}px`
            const list = lists.find((l) => {
              const r = l.getBoundingClientRect()
              return (
                e.clientX >= r.left &&
                e.clientX <= r.right &&
                e.clientY >= r.top &&
                e.clientY <= r.bottom
              )
            })
            for (const l of lists) l.classList.toggle('tbp-layout__list--over', l === list)
            if (!list) return
            const before = [
              ...list.querySelectorAll<HTMLElement>('.tbp-row:not(.tbp-row--ghost)'),
            ].find((r) => {
              const box = r.getBoundingClientRect()
              return e.clientY < box.top + box.height / 2
            })
            if (before !== el.nextElementSibling || el.parentElement !== list)
              list.insertBefore(el, before ?? null)
          }
          const up = () => {
            removeEventListener('pointermove', move)
            removeEventListener('pointerup', up)
            removeEventListener('pointercancel', up)
            lifted.remove()
            el.classList.remove('tbp-row--ghost')
            for (const l of lists) l.classList.remove('tbp-layout__list--over')
            saveRows()
          }
          move(event)
          addEventListener('pointermove', move)
          addEventListener('pointerup', up)
          addEventListener('pointercancel', up)
        }

        render()
        return () => panel.remove()
      })
    })
  },
}

/** Any CSS colour as #rrggbb, which `<input type="color">` requires. */
function toHex(color: string) {
  const probe = document.createElement('span')
  probe.style.color = color.trim() || '#9e9e9e'
  document.body.append(probe)
  const [r = 0, g = 0, b = 0] = (getComputedStyle(probe).color.match(/\d+(\.\d+)?/g) ?? []).map(
    Number,
  )
  probe.remove()
  return `#${[r, g, b].map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`
}
