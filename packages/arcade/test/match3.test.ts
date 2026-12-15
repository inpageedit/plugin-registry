import assert from 'node:assert/strict'
import { test } from 'node:test'
import { adjacent, canMove, matches, newBoard, playSwap, SIZE } from '../src/match3.js'

test('starts match-free and with a legal swap even for constant random input', () => {
  for (const v of [0, 0.2, 0.4, 0.6, 0.8, 0.99]) {
    const board = newBoard(() => v)
    assert.equal(matches(board).size, 0)
    assert.ok(canMove(board))
  }
})

test('rejects edge wrapping and illegal swaps without modifying the original board', () => {
  const board = newBoard(() => 0.2)
  const original = [...board]
  assert.equal(adjacent(SIZE - 1, SIZE), false)
  assert.equal(playSwap(board, 0, SIZE + 1), undefined)
  assert.deepEqual(board, original)
})

test('valid adjacent matches score points and refill to a playable board', () => {
  const board = newBoard(() => 0.2)
  const original = [...board]
  const attempts = board.flatMap((_, a) => [a + 1, a + SIZE].map(b => playSwap(board, a, b, () => 0.4)))
  const result = attempts.find(x => !!x)!
  assert.ok(result.points >= 3)
  assert.equal(result.board.length, SIZE ** 2)
  assert.equal(matches(result.board).size, 0)
  assert.ok(canMove(result.board))
  assert.deepEqual(board, original)
})
