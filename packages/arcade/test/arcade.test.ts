import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createGameRegistry } from '../src/registry.js'
import { nextTurn } from '../src/whack.js'

test('registers independent games and unregisters without clearing later registrations', () => {
  let changes = 0
  const registry = createGameRegistry(() => changes++)
  const game = { id: 'sample-game', title: 'Sample', mount() {} }
  const remove = registry.register(game)
  assert.equal(registry.games.get(game.id), game)
  assert.throws(() => registry.register({ ...game }), /Duplicate/)
  assert.throws(() => registry.register({ ...game, id: 'bad id' }), /Invalid/)
  remove()
  const other = { ...game }
  const removeOther = registry.register(other)
  remove()
  assert.equal(registry.games.get(game.id), other)
  removeOther()
  assert.equal(registry.games.size, 0)
  assert.equal(changes, 4)
})

test('whack picks a different target and never puts a trap on it', () => {
  for (let previous = -1; previous < 9; previous++) {
    for (const n of [0, 0.2, 0.44, 0.5, 0.999]) {
      const turn = nextTurn(previous, () => n)
      assert.ok(turn.target >= 0 && turn.target < 9)
      assert.notEqual(turn.target, previous)
      assert.notEqual(turn.trap, turn.target)
      assert.ok(turn.trap === -1 || (turn.trap >= 0 && turn.trap < 9))
      assert.ok(['edit', 'preview', 'diff'].includes(turn.action))
    }
  }
})
