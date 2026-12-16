import { endDrag, reorderRow, type CategoryEditorState } from './categoryState.js'

// Drag sort: one line marks the target slot, slid with transform (a row's own
// box-shadow would be clipped by the list's overflow)
export function attachDragHandlers(
  state: CategoryEditorState,
  list: HTMLDivElement,
  refreshList: () => void
): void {
  const computeInsertIndex = (clientY: number): number => {
    const rows = [...list.querySelectorAll('.ipe-quick-cat__row')]
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i].getBoundingClientRect()
      if (clientY < r.top + r.height / 2) return i
    }
    return rows.length
  }

  // refreshList empties the list: re-append the line on demand
  let line: HTMLDivElement | null = null
  const getLine = (): HTMLDivElement => {
    if (!line || !line.isConnected) {
      line = <div className="ipe-quick-cat__drop-line" aria-hidden="true" /> as HTMLDivElement
      line.hidden = true
      list.append(line)
    }
    return line
  }
  const hideLine = () => {
    if (line) line.hidden = true
  }
  // Sits in the list's scroll content, so it scrolls with the rows
  const showLineAt = (idx: number) => {
    const rows = [...list.querySelectorAll('.ipe-quick-cat__row')]
    if (!rows.length) return
    const el = getLine()
    const listTop = list.getBoundingClientRect().top - list.scrollTop
    const offsetOf = (row: Element) => row.getBoundingClientRect().top - listTop
    const last = rows[rows.length - 1]
    const y =
      idx < rows.length
        ? offsetOf(rows[idx]) - 4 // centred in the 6px gap above that row
        : offsetOf(last) + last.getBoundingClientRect().height + 2
    if (el.hidden) {
      // Place it first, then fade in: no slide in from the list's top
      el.style.transition = 'none'
      el.style.transform = `translateY(${Math.round(y)}px)`
      el.style.opacity = '0'
      el.hidden = false
      void el.offsetWidth // let the browser see the opacity:0 frame first
      el.style.transition = ''
      el.style.opacity = '1'
    } else {
      el.style.transform = `translateY(${Math.round(y)}px)`
    }
  }

  // Auto-scroll: a rAF loop, so holding still at an edge keeps scrolling
  const EDGE = 32
  const MAX_SPEED = 420 // px per second at the very edge
  let pointerY = 0
  let rafId = 0
  let lastTime = 0
  let carry = 0 // sub-pixel remainder, kept across frames
  const scrollStep = (now: number) => {
    rafId = 0
    if (state._dragIndex == null) return
    const dt = lastTime ? Math.min(now - lastTime, 64) : 16
    lastTime = now
    const rect = list.getBoundingClientRect()
    let speed = 0
    if (pointerY < rect.top + EDGE) {
      speed = -((rect.top + EDGE - pointerY) / EDGE) * MAX_SPEED
    } else if (pointerY > rect.bottom - EDGE) {
      speed = ((pointerY - (rect.bottom - EDGE)) / EDGE) * MAX_SPEED
    }
    if (!speed) return
    const before = list.scrollTop
    carry += (speed * dt) / 1000
    const step = Math.trunc(carry)
    if (step) carry -= step
    list.scrollTop = before + step
    // Nothing moved: already at that end
    if (step && list.scrollTop === before) return
    // The rows moved under the pointer: keep the line on its slot
    showLineAt(computeInsertIndex(pointerY))
    rafId = requestAnimationFrame(scrollStep)
  }
  const startScroll = () => {
    if (!rafId) {
      lastTime = 0
      rafId = requestAnimationFrame(scrollStep)
    }
  }
  const stopScroll = () => {
    if (rafId) cancelAnimationFrame(rafId)
    rafId = 0
    carry = 0
  }

  // A new press starts a new drag: drop any line left over from the last one
  list.addEventListener('pointerdown', (e) => {
    stopScroll()
    hideLine()
    pointerY = e.clientY
  })
  list.addEventListener('pointermove', (e) => {
    if (state._dragIndex == null) return
    e.preventDefault()
    pointerY = e.clientY
    if (!list.querySelector('.ipe-quick-cat__row')) return
    showLineAt(computeInsertIndex(pointerY))
    startScroll()
  })
  list.addEventListener('pointerup', (e) => {
    if (state._dragIndex == null) return
    stopScroll()
    reorderRow(state, computeInsertIndex(e.clientY))
    hideLine()
    refreshList()
  })
  list.addEventListener('pointercancel', () => {
    stopScroll()
    endDrag(state)
    hideLine()
    list.querySelectorAll('.ipe-quick-cat__row').forEach((el) => el.classList.remove('is-dragging'))
  })
}
