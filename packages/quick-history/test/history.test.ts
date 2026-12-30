import assert from 'node:assert/strict'
import { test } from 'node:test'
import { HistoryError, HistoryReader, tagLabel, toRow, type ApiHistory } from '../src/history.js'

const rev = (revid: number, parentid: number, size: number) => ({ revid, parentid, size })

test('size change across batches comes from the parent in the next batch', async () => {
  const batches: ApiHistory[] = [
    {
      continue: { rvcontinue: 'next' },
      query: { pages: [{ revisions: [rev(4, 3, 40), rev(3, 2, 25)] }] },
    },
    { query: { pages: [{ revisions: [rev(2, 1, 30), rev(1, 0, 10)] }] } },
  ]
  const cursors: unknown[] = []
  const reader = new HistoryReader(async (cursor) => {
    cursors.push(cursor)
    return batches.shift()!
  })
  const deltas = async () => (await reader.next()).map((row) => [row.revid, row.delta])

  assert.deepEqual(await deltas(), [[4, 15]])
  assert.equal(reader.hasMore, true)
  assert.deepEqual(await deltas(), [
    [3, -5],
    [2, 20],
    [1, 10],
  ])
  assert.equal(reader.hasMore, false)
  assert.deepEqual(cursors, [undefined, 'next'])
})

test('a failed batch can be requested again without losing revisions', async () => {
  let calls = 0
  const reader = new HistoryReader(async () => {
    calls++
    if (calls === 2) throw new Error('offline')
    if (calls === 3) return { query: { pages: [{ revisions: [rev(1, 0, 1)] }] } }
    return {
      continue: { rvcontinue: 'next' },
      query: { pages: [{ revisions: [rev(3, 2, 3), rev(2, 1, 2)] }] },
    }
  })
  await reader.next()
  await assert.rejects(reader.next(), /offline/)
  const rows = await reader.next()
  assert.deepEqual(
    rows.map((row) => row.revid),
    [2, 1]
  )
})

test('no size change when the next row is not the parent', () => {
  assert.equal(toRow(rev(9, 5, 100), rev(7, 5, 80)).delta, undefined)
})

test('hidden content is readable only when the API still gives its hash', () => {
  assert.equal(toRow({ ...rev(1, 0, 1), sha1hidden: true }).readable, false)
  assert.equal(toRow({ ...rev(1, 0, 1), sha1hidden: true, sha1: 'abc' }).readable, true)
})

test('there is no previous revision to compare with when it is hidden or does not exist', () => {
  assert.equal(toRow(rev(2, 1, 5), rev(1, 0, 1)).previous, 1)
  assert.equal(toRow(rev(2, 1, 5), { ...rev(1, 0, 1), sha1hidden: true }).previous, undefined)
  assert.equal(toRow(rev(1, 0, 1)).previous, undefined)
})

test('tag names come from their messages as plain text', () => {
  assert.equal(tagLabel('mobile', { content: '[[Help:Mobile|Mobile]] edit' }), 'Mobile edit')
  assert.equal(tagLabel('undo', { content: "''[[Undo]]''" }), 'Undo')
  assert.equal(tagLabel('hidden', { content: '-' }), '')
  assert.equal(tagLabel('custom', { missing: true }), 'custom')
})

test('missing pages and titles without a history are told apart', async () => {
  const read = (page: object) =>
    new HistoryReader(async () => ({ query: { pages: [page] } })).next()
  await assert.rejects(read({ missing: true }), (e: HistoryError) => e.reason === 'missing')
  await assert.rejects(read({ special: true }), (e: HistoryError) => e.reason === 'invalid')
})
