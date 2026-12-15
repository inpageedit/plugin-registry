import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DRAG, moveButton, nearestCorner, SNAP, settled, springEasing, step, type Axis } from '../src/motion.js'

function run(spring: typeof SNAP, from: number, to: number) {
  let axis: Axis = { x: from, v: 0 }
  let peak = from
  let frames = 0
  while (!settled(axis, to) && frames < 2000) {
    axis = step(axis, to, 1 / 60, spring)
    peak = Math.max(peak, axis.x)
    frames++
  }
  return { axis, peak, frames }
}

test('the snap spring overshoots, then settles within a second or so', () => {
  const { peak, frames } = run(SNAP, 0, 100)
  assert.ok(peak > 105, `overshoot ${peak}`)
  assert.ok(frames < 90, `${frames} frames`)
})

test('the drag spring settles on the pointer', () => {
  const { axis } = run(DRAG, 0, 300)
  assert.ok(Math.abs(axis.x - 300) < 0.5)
})

test('nearestCorner picks the quadrant', () => {
  assert.equal(nearestCorner(10, 10, 1000, 800), 'top-left')
  assert.equal(nearestCorner(990, 790, 1000, 800), 'bottom-right')
  assert.equal(nearestCorner(990, 10, 1000, 800), 'top-right')
  assert.equal(nearestCorner(10, 790, 1000, 800), 'bottom-left')
})

test('springEasing starts at 0, ends at 1 and overshoots', () => {
  const values = springEasing(SNAP).slice(7, -1).split(', ').map(Number)
  assert.equal(values[0], 0)
  assert.equal(values.at(-1), 1)
  assert.ok(Math.max(...values) > 1)
})

const current = [
  { id: 'edit', group: 'group1' },
  { id: 'move', group: 'group1' },
  { id: 'upload', group: 'group2' },
] as const

test('moveButton reorders within a group and moves across groups', () => {
  assert.deepEqual(
    moveButton([], current, 'move', { delta: -1 }).map((p) => p.id),
    ['move', 'edit', 'upload']
  )
  assert.deepEqual(moveButton([], current, 'edit', { group: 'group2' }).at(-1), {
    id: 'edit',
    group: 'group2',
  })
})

test('moveButton keeps unloaded buttons and steps over them', () => {
  const saved = [
    { id: 'edit', group: 'group1' },
    { id: 'gone', group: 'group1' },
    { id: 'move', group: 'group1' },
  ] as const
  const list = moveButton(saved, current, 'move', { delta: -1 })
  assert.deepEqual(
    list.map((p) => p.id),
    ['move', 'edit', 'gone', 'upload']
  )
})
