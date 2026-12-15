import type { ArcadeGame } from './registry.js'

import en from './locales/fish.en.json'
import zhHans from './locales/fish.zh-hans.json'
import zhHant from './locales/fish.zh-hant.json'

export const fishMessages = { en, 'zh-hans': zhHans, 'zh-hant': zhHant }

const width = 480
const height = 300
const goal = 12
const arrows = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']
type Point = { x: number; y: number }
type Fish = Point & { radius: number; vx: number }
type Round = { player: Fish; fish: Fish[]; eaten: number; outcome?: 'won' | 'lost' }

export function resolveFishContacts(round: Round) {
  if (round.outcome) return
  const { player } = round
  const overlaps = (f: Fish) => Math.hypot(f.x - player.x, f.y - player.y) < (f.radius + player.radius) * 0.85
  const contacts = round.fish.filter(overlaps)
  if (contacts.some(f => f.radius > player.radius)) {
    round.outcome = 'lost'
    return
  }
  const eaten = contacts.filter(f => f.radius < player.radius)
  if (!eaten.length) return
  round.fish = round.fish.filter(f => !eaten.includes(f))
  round.eaten += eaten.length
  player.radius += eaten.length * 1.65
  if (round.eaten >= goal) round.outcome = 'won'
}

function spawn(index: number, player: Fish): Fish {
  const side = index % 2 ? -1 : 1
  const radius = index % 4 === 3 ? 33 + Math.random() * 10 : 7 + Math.random() * 14
  return {
    x: side === 1 ? -radius * 2 : width + radius * 2,
    y: radius * 2 + Math.random() * (height - radius * 4),
    radius,
    vx: side * (25 + Math.random() * 38 + Math.min(player.radius, 40) * 0.65),
  }
}

function createRound(): Round {
  return {
    player: { x: width / 2, y: height / 2, radius: 16, vx: 1 },
    fish: [
      { x: 120, y: 100, radius: 9, vx: 37 },
      { x: 345, y: 190, radius: 11, vx: -32 },
      { x: 68, y: 220, radius: 32, vx: 52 },
      { x: 465, y: 68, radius: 21, vx: -44 },
    ],
    eaten: 0,
  }
}

export function feedingFrenzy(t: (key: keyof typeof en, params?: Record<string, number>) => string): ArcadeGame {
  return {
    id: 'arcade-fish',
    title: () => t('title'),
    mount(panel, signal) {
      const board = document.createElement('canvas')
      board.className = 'ipe-arcade__fish'
      board.width = width * 2
      board.height = height * 2
      board.tabIndex = 0
      board.setAttribute('role', 'group')
      board.setAttribute('aria-label', t('rules'))
      const ctx = board.getContext('2d')
      if (!ctx) throw new Error('Canvas 2D unavailable')
      ctx.scale(2, 2)

      const rules = document.createElement('p')
      rules.textContent = t('rules')
      const status = document.createElement('p')
      status.className = 'ipe-arcade__counters'
      status.setAttribute('role', 'status')
      const start = document.createElement('button')
      start.type = 'button'
      start.textContent = t('start')
      panel.append(rules, board, status, start)

      const water = ctx.createLinearGradient(0, 0, width * 0.24, height)
      water.addColorStop(0, '#157589')
      water.addColorStop(1, '#09223e')
      let round = createRound()
      let frame: number | undefined
      let last: number | undefined
      let spawnIn = 0.75
      let spawnIndex = 0
      let target: Point | undefined
      let pointer: number | undefined
      const keys = new Set<string>()
      const listen = { signal }

      function drawFish(f: Fish, color: string, isPlayer = false) {
        if (!ctx) return
        ctx.save()
        ctx.translate(f.x, f.y)
        ctx.scale(f.radius * Math.sign(f.vx), f.radius)
        ctx.fillStyle = color
        ctx.strokeStyle = isPlayer ? '#fff7d5' : '#122744'
        ctx.lineWidth = 0.10
        ctx.beginPath()
        ctx.moveTo(-0.64, 0)
        ctx.lineTo(-1.5, -0.54)
        ctx.lineTo(-1.44, 0.52)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.beginPath()
        ctx.ellipse(0, 0, 1, 0.65, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#f8ffff'
        ctx.beginPath()
        ctx.arc(0.48, -0.17, 0.21, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#14223a'
        ctx.beginPath()
        ctx.arc(0.55, -0.17, 0.105, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      function draw() {
        if (!ctx) return
        ctx.fillStyle = water
        ctx.fillRect(0, 0, width, height)
        ctx.strokeStyle = '#a8fbff35'
        for (let i = 0; i < 15; i++) {
          ctx.beginPath()
          ctx.arc((i * 97 + 30) % width, (i * 61 + 37) % height, 2 + i % 4, 0, Math.PI * 2)
          ctx.stroke()
        }
        for (const f of round.fish) {
          drawFish(f, f.radius < round.player.radius ? '#59ddbc' : '#ff8294')
        }
        drawFish(round.player, '#ffc45c', true)
      }

      function counts() {
        status.textContent = t('progress', { count: Math.min(round.eaten, goal), goal })
      }

      function tick(now: number) {
        frame = undefined
        if (signal.aborted) return
        const time = Math.min(0.04, (now - (last ?? now)) / 1000)
        last = now
        const { player } = round
        let dx = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))
        let dy = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'))
        if (target && !keys.size) {
          dx = target.x - player.x
          dy = target.y - player.y
        }
        const distance = Math.hypot(dx, dy)
        if (distance) {
          const step = target ? Math.min(distance, 156 * time) : 156 * time
          const bound = player.radius
          player.x = Math.min(width - bound, Math.max(bound, player.x + dx / distance * step))
          player.y = Math.min(height - bound, Math.max(bound, player.y + dy / distance * step))
          if (dx) player.vx = Math.sign(dx)
        }
        for (const f of round.fish) f.x += f.vx * time
        round.fish = round.fish.filter(f => f.vx > 0 ? f.x < width + f.radius * 2 : f.x > -f.radius * 2)
        spawnIn -= time
        if (spawnIn <= 0) {
          round.fish.push(spawn(spawnIndex++, player))
          spawnIn = 0.85
        }
        const previous = round.eaten
        resolveFishContacts(round)
        draw()
        if (round.outcome) {
          status.textContent = t(round.outcome, { count: Math.min(round.eaten, goal) })
          start.disabled = false
          start.textContent = t('again')
          if (document.activeElement === board) start.focus({ preventScroll: true })
        } else {
          if (previous !== round.eaten) counts()
          frame = requestAnimationFrame(tick)
        }
      }

      start.addEventListener('click', () => {
        round = createRound()
        last = undefined
        spawnIn = 0.75
        spawnIndex = 0
        target = undefined
        pointer = undefined
        keys.clear()
        start.disabled = true
        draw()
        counts()
        board.focus({ preventScroll: true })
        frame = requestAnimationFrame(tick)
      }, listen)
      board.addEventListener('keydown', event => {
        if (start.disabled && arrows.includes(event.key)) {
          event.preventDefault()
          target = undefined
          keys.add(event.key)
        }
      }, listen)
      board.addEventListener('keyup', event => keys.delete(event.key), listen)
      board.addEventListener('blur', () => { keys.clear(); target = undefined }, listen)

      function aim(event: PointerEvent) {
        const rect = board.getBoundingClientRect()
        target = {
          x: (event.clientX - rect.left) / rect.width * width,
          y: (event.clientY - rect.top) / rect.height * height,
        }
      }
      board.addEventListener('pointerdown', event => {
        if (!start.disabled || event.button !== 0 || pointer !== undefined) return
        board.focus({ preventScroll: true })
        board.setPointerCapture(event.pointerId)
        pointer = event.pointerId
        keys.clear()
        aim(event)
      }, listen)
      board.addEventListener('pointermove', event => {
        if (event.pointerId === pointer) aim(event)
      }, listen)
      board.addEventListener('lostpointercapture', event => {
        if (event.pointerId === pointer) pointer = undefined
      }, listen)
      signal.addEventListener('abort', () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        keys.clear()
      }, { once: true })
      draw()
      counts()
    },
  }
}
