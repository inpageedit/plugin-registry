import assert from 'node:assert/strict'
import { test } from 'node:test'
import { moveOne, parsePairs, pause, PlanError, prepare } from '../src/move.js'

const normalized = (title: string) => title.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase()) || undefined
const a = { title: 'A', ns: 0, pageid: 8, actions: { move: true, edit: true } }
const b = { title: 'B', ns: 0, missing: true, actions: { edit: true, 'move-target': true } }
const mock = (snapshot: unknown[], move?: unknown, normalized?: Array<{ from: string; to: string }>) => {
  const calls: Array<{ method: string; params: Record<string, unknown>; retry?: boolean }> = []
  const api = {
    async post(params: Record<string, unknown>) {
      calls.push({ method: 'query', params })
      return { data: { query: { pages: snapshot, normalized } } }
    },
    async postWithToken(token: string, params: Record<string, unknown>, options: { shouldRetry: () => boolean }) {
      calls.push({ method: token, params, retry: options.shouldRetry() })
      return { data: { move } }
    },
  } as unknown as Parameters<typeof prepare>[0]
  return { api, calls }
}
const is = (code: PlanError['code']) => (error: unknown) => error instanceof PlanError && error.code === code

test('reads explicit pairs and rejects overlaps, invalid lines and excess rows', () => {
  assert.deepEqual(parsePairs('A -> B', title => title, 2), [{ from: 'A', to: 'B' }])
  assert.deepEqual(parsePairs('A -> B\tC', title => title, 2), [{ from: 'A -> B', to: 'C' }])
  assert.throws(() => parsePairs('A->B', title => title, 2), is('syntax'))
  assert.deepEqual(parsePairs('a → B\n\nc\tD', normalized, 2), [{ from: 'A', to: 'B' }, { from: 'C', to: 'D' }])
  for (const input of ['a → A', 'A → B\nB → C', 'A → B\nB → A', 'A → B\nC → B']) {
    assert.throws(() => parsePairs(input, normalized, 10), is('overlap'))
  }
  assert.throws(() => parsePairs('A', normalized, 3), is('syntax'))
  assert.throws(() => parsePairs('A → B\nC → D', normalized, 1), is('limit'))
})

test('preflight uses canonical wiki titles, requires permission and never writes', async () => {
  const { api, calls } = mock([a, b], undefined, [{ from: 'Alias', to: 'A' }])
  assert.deepEqual(await prepare(api, [{ from: 'Alias', to: 'B' }], 'Tester', () => true), [{ from: 'A', to: 'B', pageid: 8 }])
  assert.deepEqual(calls.map(call => call.method), ['query'])
  assert.equal(calls[0].params.assertuser, 'Tester')
  await assert.rejects(prepare(mock([{ ...a, actions: { edit: true, move: false } }, b]).api,
    [{ from: 'A', to: 'B' }], 'Tester', () => true), is('source'))
})

test('allows File and MediaWiki moves when the wiki permits them', async () => {
  for (const [ns, from, to] of [
    [6, 'File:Old.png', 'File:New.png'],
    [8, 'MediaWiki:Old', 'MediaWiki:New'],
  ] as const) {
    const pair = { from, to }
    const source = { ...a, ns, title: from }
    const target = { ...b, ns, title: to }
    const { api, calls } = mock([source, target], pair)
    const [row] = await prepare(api, [pair], 'Tester', () => true)
    assert.deepEqual(row, { ...pair, pageid: source.pageid })
    assert.equal(await moveOne(api, row, 'Tester', 'Reason', () => true), 'moved')
    assert.deepEqual(calls.map(call => call.method), ['query', 'query', 'csrf'])

    const denied = mock([source, { ...target, actions: { edit: true, 'move-target': false } }])
    await assert.rejects(moveOne(denied.api, row, 'Tester', 'Reason', () => true), is('destination'))
    assert.deepEqual(denied.calls.map(call => call.method), ['query'])
  }
})

test('recheck stops on destination appearance, replaced source or cancellation', async () => {
  const row = { from: 'A', to: 'B', pageid: 8 }
  for (const [pages, reason] of [[[a, { ...b, missing: false, pageid: 9, redirect: true }], 'destination'],
    [[{ ...a, pageid: 90 }, b], 'changed']] as const) {
    const { api, calls } = mock([...pages])
    await assert.rejects(moveOne(api, row, 'Tester', 'Reason', () => true), is(reason))
    assert.equal(calls.length, 1)
  }
  const { api, calls } = mock([a, b])
  assert.equal(await moveOne(api, row, 'Tester', 'Reason', () => false), false)
  assert.equal(calls.length, 1)
})

test('moves by ID without suppressing redirects or retrying; unexpected outcomes stop', async () => {
  const row = { from: 'A', to: 'B', pageid: 8 }
  const good = mock([a, b], { from: 'A', to: 'B', moveoverredirect: false })
  assert.equal(await moveOne(good.api, row, 'Tester', 'Reason', () => true), 'moved')
  assert.deepEqual(good.calls[1], { method: 'csrf', retry: false, params: { action: 'move',
    fromid: 8, to: 'B', reason: 'Reason', watchlist: 'nochange', movetalk: true, formatversion: 2, assert: 'user', assertuser: 'Tester' } })
  const ambiguous = mock([a, b], { from: 'A', to: 'B', moveoverredirect: true })
  assert.equal(await moveOne(ambiguous.api, row, 'Tester', 'Reason', () => true), 'overwritten')
})

test('closing the modal interrupts the interval immediately', async () => {
  const controller = new AbortController()
  assert.equal(await pause(0, controller.signal), true)
  const pending = pause(60, controller.signal)
  controller.abort()
  assert.equal(await pending, false)
})

test('applies explicit choices and only checks a paired talk destination when moving talk', async () => {
  const pair = { from: 'A', to: 'B' }
  const row = { ...pair, pageid: 8 }
  const { api, calls } = mock([{ ...a, talkid: 123 }, { ...b, talkid: 456 }], { ...pair })
  await assert.rejects(prepare(api, [pair], 'Tester', () => true), is('talkDestination'))
  await assert.rejects(moveOne(api, row, 'Tester', 'Reason', () => true), is('talkDestination'))
  const options = { talk: false, subpages: true, noRedirect: true }
  assert.deepEqual(await prepare(api, [pair], 'Tester', () => true, options), [row])
  assert.equal(await moveOne(api, row, 'Tester', 'Reason', () => true, options), 'moved')
  const request = calls.at(-1)?.params
  assert.equal(request?.movetalk, undefined)
  assert.equal(request?.movesubpages, true)
  assert.equal(request?.noredirect, true)
  assert.equal(calls[0].params.inprop, 'talkid')
})

test('reports confirmed main move separately from incomplete talk/subpage work', async () => {
  const row = { from: 'A', to: 'B', pageid: 8 }
  for (const [extra, outcome] of [
    [{ 'talkmove-error-code': 'articleexists' }, 'talkFailed'],
    [{ 'talkmove-errors': [{ code: 'articleexists' }] }, 'talkFailed'],
    [{ talkmoveoverredirect: true }, 'overwritten'],
    [{ subpages: [{ from: 'A/a', to: 'B/a' }, { from: 'A/b', errors: [{ code: 'articleexists' }] }] }, 'subpagesFailed'],
    [{ 'subpages-talk': { errors: [{ code: 'protectedpage' }] } }, 'subpagesFailed'],
    [{ subpages: [{ from: 'A/a', to: 'B/a' }] }, 'moved'],
  ] as const) {
    const { api } = mock([a, b], { from: 'A', to: 'B', ...extra })
    assert.equal(await moveOne(api, row, 'Tester', 'Reason', () => true), outcome)
  }
})

test('rejects a parent and child explicitly entered in the same subpage batch', async () => {
  const { api } = mock([a, b, { ...a, title: 'A/sub', pageid: 9 }, { ...b, title: 'C' }])
  const pairs = [{ from: 'A', to: 'B' }, { from: 'A/sub', to: 'C' }]
  await assert.rejects(prepare(api, pairs, 'Tester', () => true, { talk: true, subpages: true, noRedirect: false }), is('overlap'))
  assert.equal((await prepare(api, pairs, 'Tester', () => true)).length, 2)
})
