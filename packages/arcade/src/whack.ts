import type { ArcadeGame } from './registry.js'
import type en from './locales/en.json'

const CELLS = 9
const GAME_MS = 30_000
const TURN_MS = 850
type Text = (key: keyof typeof en, vars?: Record<string, number>) => string
type Action = 'edit' | 'preview' | 'diff'
const actions: readonly Action[] = ['edit', 'preview', 'diff']

export function nextTurn(previous: number, random = Math.random) {
  const choices = Array.from({ length: CELLS }, (_, i) => i).filter(i => i !== previous)
  const target = choices[Math.floor(random() * choices.length)]!
  const trapIndex = Math.floor(random() * (CELLS - 1))
  const trap = random() < 0.45 ? (trapIndex < target ? trapIndex : trapIndex + 1) : -1
  return { target, trap, action: actions[Math.floor(random() * actions.length)]! }
}

export function whack(t: Text): ArcadeGame {
  return {
    id: 'arcade-whack',
    title: () => t('whack'),
    mount(panel, signal) {
      const instructions = document.createElement('p')
      instructions.textContent = t('instructions')
      const counters = document.createElement('p')
      counters.className = 'ipe-arcade__counters'
      const outcome = document.createElement('p')
      outcome.setAttribute('role', 'status')
      const start = document.createElement('button')
      start.type = 'button'
      start.textContent = t('start')
      const grid = document.createElement('div')
      grid.className = 'ipe-arcade__grid'
      const cells = Array.from({ length: CELLS }, (_, index) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.addEventListener('click', () => hit(index), { signal })
        grid.append(button)
        return button
      })
      panel.append(instructions, counters, start, grid, outcome)

      let score = 0
      let deadline = 0
      let wave: ReturnType<typeof setInterval> | undefined
      let clock: ReturnType<typeof setInterval> | undefined
      let turn: ReturnType<typeof nextTurn> | undefined
      let targetHit = false
      let trapHit = false
      function paintCounters() {
        const text = t('counters', { score, seconds: deadline ? Math.ceil(Math.max(0, deadline - performance.now()) / 1000) : 0 })
        if (counters.textContent !== text) counters.textContent = text
      }
      function paint() {
        paintCounters()
        cells.forEach((button, i) => {
          const state = turn?.target === i && !targetHit ? turn.action : turn?.trap === i && !trapHit ? 'submit' : undefined
          button.textContent = state ? t(state) : String(i + 1)
          button.dataset.kind = state === 'submit' ? 'trap' : state ? 'target' : ''
          button.setAttribute('aria-label', state ? t(state) + ', ' + (i + 1) : t('cell', { number: i + 1 }))
          button.disabled = !deadline
        })
      }
      function stop() {
        deadline = 0
        turn = undefined
        clearInterval(wave)
        clearInterval(clock)
      }
      function update() {
        if (!deadline) return
        if (performance.now() >= deadline) {
          stop()
          start.disabled = false
          start.textContent = t('again')
          if (grid.contains(document.activeElement)) start.focus({ preventScroll: true })
          outcome.textContent = t('finished', { score })
          paint()
        } else {
          paintCounters()
        }
      }
      function advance() {
        if (!deadline || performance.now() >= deadline) return update()
        turn = nextTurn(turn?.target ?? -1)
        targetHit = trapHit = false
        paint()
      }
      function hit(index: number) {
        if (!deadline || performance.now() >= deadline) return update()
        if (index === turn?.target && !targetHit) {
          targetHit = true
          score++
        } else if (index === turn?.trap && !trapHit) {
          trapHit = true
          score = Math.max(0, score - 1)
        }
        paint()
      }
      start.addEventListener('click', () => {
        if (deadline) return
        score = 0
        deadline = performance.now() + GAME_MS
        outcome.textContent = ''
        start.disabled = true
        advance()
        cells[0]?.focus({ preventScroll: true })
        wave = setInterval(advance, TURN_MS)
        clock = setInterval(update, 100)
      }, { signal })
      grid.addEventListener('keydown', event => {
        if (!/^[1-9]$/.test(event.key) || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
        event.preventDefault()
        hit(Number(event.key) - 1)
      }, { signal })
      signal.addEventListener('abort', stop, { once: true })
      paint()
    },
  }
}
