import type { ArcadeGame } from './registry.js'

import en from './locales/zuma.en.json'
import zhHans from './locales/zuma.zh-hans.json'
import zhHant from './locales/zuma.zh-hant.json'

const colors = ['#b93b57', '#2362a7', '#178273', '#a85814'] as const
const symbols = ['●', '◆', '▲', '■'] as const
const STEP = 14
const SPEED = 11
const RADIUS = 6.1
const SHOT_RADIUS = 8
const origin = { x: 153, y: 108 }
const track = 'M 12 22 H 236 Q 295 22 295 82 V 137 Q 295 192 241 192 H 76 Q 30 192 30 147 V 100 Q 30 60 68 60 H 211 Q 253 60 253 101 V 132 Q 253 156 226 156 H 119'
const NS = 'http://www.w3.org/2000/svg'

function svg<K extends keyof SVGElementTagNameMap>(name: K, attrs: Readonly<Record<string, string | number>> = {}) {
  const el = document.createElementNS(NS, name)
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value))
  return el
}

export function insertMarble(chain: readonly number[], index: number, color: number) {
  const next = [...chain]
  next.splice(index, 0, color)
  function run(i: number) {
    let first = i
    let last = i + 1
    while (first > 0 && next[first - 1] === next[i]) first--
    while (last < next.length && next[last] === next[i]) last++
    return { first, last }
  }
  let { first, last } = run(index)
  let cleared = 0
  while (last - first >= 3) {
    const size = last - first
    cleared += size
    next.splice(first, size)
    if (first === 0 || first >= next.length || next[first - 1] !== next[first]) break
    ;({ first, last } = run(first))
  }
  return { chain: next, cleared }
}

function makeChain() {
  const chain: number[] = []
  for (let i = 0; i < 28; i++) {
    const previous = chain[i - 1]
    const choices = colors.map((_, n) => n).filter(n => n !== previous || n !== chain[i - 2])
    chain.push(pick(choices))
  }
  return chain
}

function pick(list: readonly number[]) {
  return list[Math.floor(Math.random() * list.length)]!
}

export const zumaMessages = { en, 'zh-hans': zhHans, 'zh-hant': zhHant }

export function zuma(t: (key: keyof typeof en) => string): ArcadeGame {
  const id = 'arcade-zuma'
  return {
    id,
    title: () => t('zumaTitle'),
    mount(panel, signal) {
      const title = t('zumaTitle')
      const startLabel = t('zumaStart')
      const retry = t('zumaRetry')
      const rules = t('zumaRules')
      const clearedLabel = t('zumaCleared')
      const won = t('zumaWon')
      const lost = t('zumaLost')
      const currentLabel = t('zumaCurrent')
      const nextLabel = t('zumaNext')
      const wrapper = document.createElement('div')
      wrapper.className = 'ipe-arcade-zuma'
      const instructions = document.createElement('p')
      instructions.textContent = rules
      const start = document.createElement('button')
      start.type = 'button'
      start.textContent = startLabel
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      const board = svg('svg', { viewBox: '0 0 308 208', tabindex: 0, role: 'group', 'aria-label': title })
      const rail = svg('path', { d: track, class: 'ipe-arcade-zuma__rail' })
      const gate = svg('circle', { cx: 119, cy: 156, r: 9, class: 'ipe-arcade-zuma__gate' })
      const trail = svg('line', { opacity: 0, class: 'ipe-arcade-zuma__shot' })
      const marker = svg('circle', { r: 9, opacity: 0, class: 'ipe-arcade-zuma__aim' })
      const beads = svg('g')
      const launcher = marble()
      board.append(rail, gate, trail, marker, beads, launcher.group)
      wrapper.append(instructions, start, board, status)
      panel.append(wrapper)
      const extent = rail.getTotalLength()

      function marble() {
        const group = svg('g')
        const dot = svg('circle', { r: RADIUS })
        const label = svg('text', { y: 0.25, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'aria-hidden': 'true' })
        group.append(dot, label)
        return { group, dot, label }
      }
      function paintMarble(node: ReturnType<typeof marble>, color: number, x: number, y: number) {
        node.group.setAttribute('transform', `translate(${x} ${y})`)
        node.dot.setAttribute('fill', colors[color]!)
        node.label.textContent = symbols[color]!
      }
      let chain: number[] = []
      let shot = 0
      let queued = 0
      let count = 0
      let lead = 0
      let playing = false
      let frame = 0
      let lastFrame = 0
      let lastShot = -Infinity
      let aim = -1
      const nodes: ReturnType<typeof marble>[] = []
      function setStatus(extra = '') {
        status.textContent = extra || `${clearedLabel}: ${count} · ${currentLabel}: ${symbols[shot]} · ${nextLabel}: ${symbols[queued]}`
      }
      function visible() {
        return chain.map((color, i) => ({ color, i, distance: lead - STEP * i }))
          .filter(e => e.distance >= 0 && e.distance <= extent)
          .map(e => ({ ...e, point: rail.getPointAtLength(e.distance) }))
      }
      function draw(now: number) {
        const shown = visible()
        while (nodes.length < shown.length) {
          const node = marble()
          nodes.push(node)
          beads.append(node.group)
        }
        nodes.forEach((node, n) => {
          const e = shown[n]
          node.group.setAttribute('display', e ? 'inline' : 'none')
          if (e) paintMarble(node, e.color, e.point.x, e.point.y)
        })
        const aimed = shown.find(e => e.i === aim)
        marker.setAttribute('opacity', aimed ? '1' : '0')
        if (aimed) {
          marker.setAttribute('cx', String(aimed.point.x))
          marker.setAttribute('cy', String(aimed.point.y))
        }
        trail.setAttribute('opacity', now - lastShot < 110 ? '0.85' : '0')
        paintMarble(launcher, shot, origin.x, origin.y)
      }
      function stop(outcome: string) {
        playing = false
        cancelAnimationFrame(frame)
        start.disabled = false
        start.textContent = retry
        aim = -1
        draw(Infinity)
        setStatus(`${outcome} ${clearedLabel}: ${count}`)
        if (document.activeElement === board) start.focus({ preventScroll: true })
      }
      function step(now: number) {
        if (!playing || signal.aborted) return
        lead += Math.max(0, Math.min(80, now - lastFrame)) / 1000 * SPEED
        lastFrame = now
        if (lead >= extent) return stop(lost)
        draw(now)
        frame = requestAnimationFrame(step)
      }
      function fire(x: number, y: number) {
        const now = performance.now()
        if (!playing || now - lastShot < 125) return
        const dx = x - origin.x
        const dy = y - origin.y
        const norm = Math.hypot(dx, dy)
        if (norm < 1) return
        const ux = dx / norm
        const uy = dy / norm
        let hit: ReturnType<typeof visible>[number] | undefined
        let closest = 420
        for (const bead of visible()) {
          const bx = bead.point.x - origin.x
          const by = bead.point.y - origin.y
          const along = bx * ux + by * uy
          const offset = bx * uy - by * ux
          if (along <= 0 || Math.abs(offset) > SHOT_RADIUS) continue
          const impact = along - Math.sqrt(SHOT_RADIUS ** 2 - offset ** 2)
          if (impact < closest) { closest = impact; hit = bead }
        }
        lastShot = now
        trail.setAttribute('x1', String(origin.x))
        trail.setAttribute('y1', String(origin.y))
        trail.setAttribute('x2', String(origin.x + ux * closest))
        trail.setAttribute('y2', String(origin.y + uy * closest))
        trail.setAttribute('stroke', colors[shot]!)
        if (hit) {
          const front = rail.getPointAtLength(Math.min(extent, hit.distance + 2))
          const rear = rail.getPointAtLength(Math.max(0, hit.distance - 2))
          const cx = origin.x + ux * closest - hit.point.x
          const cy = origin.y + uy * closest - hit.point.y
          const index = hit.i + (cx * (front.x - rear.x) + cy * (front.y - rear.y) < 0 ? 1 : 0)
          const result = insertMarble(chain, index, shot)
          chain = result.chain
          count += result.cleared
          if (!chain.length) return stop(won)
          // Slide the chain back after a match so undisplayed marbles have time to enter.
          lead = Math.max(0, lead - Math.max(0, result.cleared - 1) * STEP)
          aim = -1
        }
        shot = chain.includes(queued) ? queued : pick(chain)
        queued = pick([...new Set(chain)])
        setStatus()
        draw(now)
      }
      start.addEventListener('click', () => {
        if (playing || signal.aborted) return
        playing = true
        count = 0
        chain = makeChain()
        lead = 270
        shot = pick([...new Set(chain.slice(0, 20))])
        queued = pick([...new Set(chain.slice(0, 20))])
        start.disabled = true
        lastFrame = performance.now()
        lastShot = -Infinity
        setStatus()
        draw(lastFrame)
        board.focus({ preventScroll: true })
        frame = requestAnimationFrame(step)
      }, { signal })
      board.addEventListener('pointerup', event => {
        if (event.button !== 0) return
        const matrix = board.getScreenCTM()
        if (!matrix) return
        const point = board.createSVGPoint()
        point.x = event.clientX
        point.y = event.clientY
        const { x, y } = point.matrixTransform(matrix.inverse())
        aim = -1
        fire(x, y)
      }, { signal })
      board.addEventListener('keydown', event => {
        if (!playing || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return
        const shown = visible()
        if (!shown.length) return
        const before = shown.findIndex(e => e.i === aim)
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
          event.preventDefault()
          const dir = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1
          const index = before < 0 ? 0 : (before + dir + shown.length) % shown.length
          aim = shown[index]!.i
          draw(performance.now())
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          const { x, y } = (shown[before] ?? shown[0]!).point
          fire(x, y)
        }
      }, { signal })
      draw(0)
      return () => {
        playing = false
        cancelAnimationFrame(frame)
      }
    },
  }
}
