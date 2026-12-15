import assert from 'node:assert/strict'
import { test } from 'node:test'
import { insertMarble } from '../src/zuma.js'

test('a shot inserts without destroying nonmatching marbles', () => {
  const before = [0, 1, 1, 2]
  assert.deepEqual(insertMarble(before, 2, 3), { chain: [0, 1, 3, 1, 2], cleared: 0 })
  assert.deepEqual(before, [0, 1, 1, 2])
})

test('a three-in-a-row shot clears marbles and resolves the match on rejoining', () => {
  assert.deepEqual(insertMarble([0, 0, 1, 1, 0, 2], 3, 1), { chain: [2], cleared: 6 })
  assert.deepEqual(insertMarble([2, 2], 0, 2), { chain: [], cleared: 3 })
})

test('rejoining unequal or short runs does not clear them', () => {
  assert.deepEqual(insertMarble([0, 1, 1, 0], 2, 1), { chain: [0, 0], cleared: 3 })
  assert.deepEqual(insertMarble([0, 1, 1, 2], 2, 1), { chain: [0, 2], cleared: 3 })
})
