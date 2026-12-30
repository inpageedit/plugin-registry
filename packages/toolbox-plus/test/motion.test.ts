import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  directionsOf,
  DRAG,
  fitsViewport,
  iconColorFor,
  nearestCorner,
  placeAt,
  rowsOf,
  SNAP,
  settled,
  spreadOf,
  springEasing,
  step,
  type Axis,
} from '../src/motion.js'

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

test('both springs settle on the target without overshooting', () => {
  for (const spring of [DRAG, SNAP]) {
    const { axis, peak, frames } = run(spring, 0, 300)
    assert.ok(Math.abs(axis.x - 300) < 0.5)
    assert.ok(peak <= 300.5, `overshoot ${peak}`)
    assert.ok(frames < 60, `${frames} frames`)
  }
})

test('nearestCorner picks the quadrant', () => {
  assert.equal(nearestCorner(10, 10, 1000, 800), 'top-left')
  assert.equal(nearestCorner(990, 790, 1000, 800), 'bottom-right')
  assert.equal(nearestCorner(990, 10, 1000, 800), 'top-right')
  assert.equal(nearestCorner(10, 790, 1000, 800), 'bottom-left')
})

test('springEasing starts at 0 and ends at 1', () => {
  const values = springEasing(SNAP).slice(7, -1).split(', ').map(Number)
  assert.equal(values[0], 0)
  assert.equal(values.at(-1), 1)
})

test('rowsOf lists saved buttons first, unloaded ones included, then new ones', () => {
  const saved = [
    { id: 'thank', group: 'group1', name: 'Thank' },
    { id: 'move', group: 'group1' },
  ] as const
  const current = [
    { id: 'edit', group: 'group1', name: 'Edit' },
    { id: 'move', group: 'group1', name: 'Move' },
    { id: 'upload', group: 'group2', name: 'Upload' },
  ] as const
  assert.deepEqual(rowsOf(saved, current, 'group1'), [
    { id: 'thank', group: 'group1', name: 'Thank', loaded: false },
    { id: 'move', group: 'group1', name: 'Move', loaded: true },
    { id: 'edit', group: 'group1', name: 'Edit', loaded: true },
  ])
  assert.deepEqual(
    rowsOf(saved, current, 'group2').map((r) => r.id),
    ['upload'],
  )
})

test('spreadOf spreads along an edge with room, and keeps the L near a corner', () => {
  const at = (x: number, y: number) => ({ left: x, top: y, right: x + 48, bottom: y + 48 })
  const lengths = { group1: 150, group2: 150 }
  assert.equal(spreadOf(at(476, 720), 1000, 800, lengths), 'row')
  assert.equal(spreadOf(at(20, 376), 1000, 800, lengths), 'column')
  assert.equal(spreadOf(at(920, 720), 1000, 800, lengths), undefined)
  assert.equal(spreadOf(at(476, 720), 1000, 800, { group1: 600, group2: 150 }), undefined)
})

test('iconColorFor picks black on light colours and white on dark ones', () => {
  assert.equal(iconColorFor('#ffeb3b'), '#000')
  assert.equal(iconColorFor('#ffffff'), '#000')
  assert.equal(iconColorFor('#3f51b5'), '#fff')
  assert.equal(iconColorFor('#000000'), '#fff')
})

test('fitsViewport independently checks expanded group bounds including the edge margin', () => {
  const vertical = { left: 914, top: 400, right: 950, bottom: 700 }
  const horizontal = { left: 600, top: 730, right: 900, bottom: 766 }
  assert.ok(fitsViewport(vertical, 1000, 800))
  assert.ok(fitsViewport(horizontal, 1000, 800))
  assert.ok(!fitsViewport(vertical, 1000, 680))
  assert.ok(fitsViewport(horizontal, 910, 800))
  assert.ok(!fitsViewport(vertical, 910, 800))
  assert.ok(!fitsViewport({ ...horizontal, left: -1 }, 1000, 800))
  assert.ok(!fitsViewport({ ...vertical, top: 7 }, 1000, 800))
  assert.ok(!fitsViewport({ ...horizontal, bottom: 793 }, 1000, 800))
  assert.ok(!fitsViewport({ left: 50, right: 50, top: 50, bottom: 50 }, 1000, 800))
})

test('placeAt counts from the toggler and keeps buttons that are not loaded where they were', () => {
  const saved = [
    { id: 'edit', group: 'group1' as const },
    { id: 'gone', group: 'group1' as const },
    { id: 'move', group: 'group1' as const },
    { id: 'prefs', group: 'group2' as const },
  ]
  const current = saved.filter((p) => p.id !== 'gone')
  const order = (id: string, group: 'group1' | 'group2', rank: number) =>
    placeAt(saved, current, id, group, rank).map((p) => `${p.group.at(-1)}:${p.id}`)

  assert.deepEqual(order('edit', 'group1', 0), ['1:gone', '1:move', '2:prefs', '1:edit'])
  assert.deepEqual(order('move', 'group1', 1), ['1:move', '1:edit', '1:gone', '2:prefs'])
  assert.deepEqual(order('edit', 'group2', 1), ['1:gone', '1:move', '2:edit', '2:prefs'])
  assert.deepEqual(order('edit', 'group2', 0), ['1:gone', '1:move', '2:prefs', '2:edit'])
})

test('directionsOf mirrors with the corner and follows the spread', () => {
  assert.deepEqual(directionsOf('bottom-right'), {
    group1: { x: 0, y: -1 },
    group2: { x: -1, y: 0 },
  })
  assert.deepEqual(directionsOf('top-left'), { group1: { x: 0, y: 1 }, group2: { x: 1, y: 0 } })
  assert.deepEqual(directionsOf('top-left', 'row'), {
    group1: { x: 1, y: 0 },
    group2: { x: -1, y: 0 },
  })
  assert.deepEqual(directionsOf('top-left', 'column'), {
    group1: { x: 0, y: -1 },
    group2: { x: 0, y: 1 },
  })
})
