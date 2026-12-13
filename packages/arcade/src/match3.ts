import type { ArcadeGame } from './registry.js'
import en from './locales/match3.en.json'
import hans from './locales/match3.zh-hans.json'
import hant from './locales/match3.zh-hant.json'

export const SIZE = 6
const COLORS = 5
const MOVES = 20
const N = SIZE * SIZE
const shapes = ['●', '◆', '▲', '■', '★']

export const match3Messages = { en, 'zh-hans': hans, 'zh-hant': hant }
type Text = (key: keyof typeof en, vars?: Record<string, string | number>) => string
const names = ['circle', 'diamond', 'triangle', 'square', 'star'] as const

export function matches(board: readonly number[]) {
  const found = new Set<number>()
  for (const stride of [1, SIZE]) {
    for (let line = 0; line < SIZE; line++) {
      const base = stride === 1 ? line * SIZE : line
      for (let i = 0; i < SIZE;) {
        let end = i + 1
        while (end < SIZE && board[base + end * stride] === board[base + i * stride]) end++
        if (end - i >= 3) for (let j = i; j < end; j++) found.add(base + j * stride)
        i = end
      }
    }
  }
  return found
}

export function adjacent(a: number, b: number) {
  return Math.abs(Math.floor(a / SIZE) - Math.floor(b / SIZE)) + Math.abs(a % SIZE - b % SIZE) === 1
}

function swap(board: number[], a: number, b: number) {
  const tile = board[a]!
  board[a] = board[b]!
  board[b] = tile
}

export function canMove(board: readonly number[]) {
  const candidate = [...board]
  for (let a = 0; a < N; a++) for (const b of [a + 1, a + SIZE]) {
    if (b >= N || !adjacent(a, b) || board[a] === board[b]) continue
    swap(candidate, a, b)
    const found = matches(candidate).size > 0
    swap(candidate, a, b)
    if (found) return true
  }
  return false
}

function fill(random: () => number) {
  const result: number[] = []
  for (let i = 0; i < N; i++) {
    const choices = Array.from({ length: COLORS }, (_, color) => color).filter(color =>
      !(i % SIZE >= 2 && result[i - 1] === color && result[i - 2] === color) &&
      !(i >= 2 * SIZE && result[i - SIZE] === color && result[i - 2 * SIZE] === color),
    )
    result.push(choices[Math.floor(random() * choices.length)]!)
  }
  return result
}

export function newBoard(random = Math.random) {
  for (let tries = 0; tries < 20; tries++) {
    const board = fill(random)
    if (canMove(board)) return board
  }
  // A match-free fallback with a known move (swap index 1 with index 7).
  return [0, 1, 0, 3, 4, 2, 3, 0, 2, 4, 1, 0, 4, 3, 1, 0, 2, 4,
    1, 2, 4, 3, 0, 1, 3, 0, 2, 1, 4, 3, 2, 4, 3, 0, 2, 0]
}

export function playSwap(source: readonly number[], a: number, b: number, random = Math.random) {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || a >= N || b < 0 || b >= N ||
    !adjacent(a, b) || source[a] === source[b]) return
  const board = [...source]
  swap(board, a, b)
  let found = matches(board)
  if (!found.size) return
  let points = 0
  for (let wave = 0; found.size && wave < 20; wave++) {
    points += found.size
    for (let col = 0; col < SIZE; col++) {
      let to = SIZE - 1
      for (let row = SIZE - 1; row >= 0; row--) {
        const from = row * SIZE + col
        if (!found.has(from)) board[to-- * SIZE + col] = board[from]!
      }
      while (to >= 0) board[to-- * SIZE + col] = Math.floor(random() * COLORS)
    }
    found = matches(board)
  }
  const reshuffled = !!found.size || !canMove(board)
  return { board: reshuffled ? newBoard(random) : board, points, reshuffled }
}

export function match3(t: Text): ArcadeGame {
  return {
    id: 'arcade-match3',
    title: () => t('title'),
    mount(panel, signal) {
      const el = document.createElement('div')
      el.className = 'ipe-match3'
      const instructions = document.createElement('p')
      instructions.textContent = t('instructions')
      const stats = document.createElement('p')
      const reset = document.createElement('button')
      reset.type = 'button'
      reset.textContent = t('reset')
      const grid = document.createElement('div')
      grid.className = 'ipe-match3__grid'
      grid.setAttribute('role', 'group')
      grid.setAttribute('aria-label', t('title'))
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      el.append(instructions, stats, reset, grid, status)
      panel.append(el)

      let board = newBoard()
      let score = 0
      let moves = MOVES
      let selected: number | undefined
      let focused = 0
      const cells = Array.from({ length: N }, (_, i) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.addEventListener('click', () => choose(i), { signal })
        button.addEventListener('focus', () => moveFocus(i), { signal })
        grid.append(button)
        return button
      })
      function moveFocus(i: number) {
        cells[focused]!.tabIndex = -1
        focused = i
        cells[focused]!.tabIndex = 0
      }
      function render(message = '') {
        stats.textContent = `${t('score', { score })} · ${t('moves', { moves })}`
        status.textContent = [message, moves ? '' : `${t('end')} ${t('score', { score })}`].filter(Boolean).join(' ')
        if (!moves && grid.contains(document.activeElement)) reset.focus()
        cells.forEach((cell, i) => {
          const color = board[i]!
          cell.textContent = shapes[color]!
          cell.dataset.color = String(color)
          cell.setAttribute('aria-label', t('tile', { number: i + 1, name: t(names[color]!) }))
          cell.setAttribute('aria-pressed', String(selected === i))
          cell.tabIndex = i === focused ? 0 : -1
          cell.disabled = !moves
        })
      }
      function choose(i: number) {
        if (!moves) return
        if (selected === i || selected === undefined || !adjacent(selected, i)) {
          selected = selected === i ? undefined : i
          render()
          return
        }
        const result = playSwap(board, selected, i)
        selected = undefined
        if (!result) return render(t('invalid'))
        board = result.board
        score += result.points
        moves--
        render(result.reshuffled ? t('shuffle') : '')
      }
      reset.addEventListener('click', () => {
        board = newBoard()
        score = 0
        moves = MOVES
        selected = undefined
        render()
      }, { signal })
      grid.addEventListener('keydown', event => {
        const rtl = getComputedStyle(grid).direction === 'rtl'
        const step = event.key === 'ArrowUp' ? -SIZE : event.key === 'ArrowDown' ? SIZE :
          event.key === 'ArrowLeft' ? (rtl ? 1 : -1) : event.key === 'ArrowRight' ? (rtl ? -1 : 1) : 0
        if (!step) return
        event.preventDefault()
        const next = focused + step
        if (next >= 0 && next < N && adjacent(focused, next)) cells[next]!.focus({ preventScroll: true })
      }, { signal })
      render()
    },
  }
}
