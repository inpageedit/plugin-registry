import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolveFishContacts } from '../src/fish.js'

const fish = (x: number, radius: number) => ({ x, y: 80, radius, vx: 1 })

test('smaller fish are eaten and grow the player; equal and distant fish remain', () => {
  const player = fish(80, 16)
  const round = { player, fish: [fish(81, 10), fish(80, 16), fish(130, 8)], eaten: 0 }
  resolveFishContacts(round)
  assert.equal(round.eaten, 1)
  assert.equal(round.fish.length, 2)
  assert.ok(player.radius > 16)
})

test('a larger fish ends the round even when touching prey at the same time', () => {
  const round = { player: fish(80, 16), fish: [fish(81, 10), fish(82, 24)], eaten: 0, outcome: undefined }
  resolveFishContacts(round)
  assert.equal(round.outcome, 'lost')
  assert.equal(round.eaten, 0)
})

test('eating the final fish wins and freezes the score', () => {
  const round = { player: fish(80, 30), fish: [fish(81, 10), fish(200, 40)], eaten: 11, outcome: undefined }
  resolveFishContacts(round)
  assert.equal(round.outcome, 'won')
  round.fish[0]!.x = 80
  resolveFishContacts(round)
  assert.equal(round.outcome, 'won')
  assert.equal(round.eaten, 12)
})
