import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isUnpatrolled, patrolRevision } from '../src/revision.js'

test('uses the ID of the revision shown on the right, not the request selector', () => {
  assert.equal(patrolRevision({ fromrev: 100, torelative: 'next' }, 101), 101)
  assert.equal(patrolRevision({ fromrev: 100, torev: 105 }, 106), 106)
})

test('does not offer patrol for unsaved text or a missing or invalid revision', () => {
  assert.equal(patrolRevision({ fromtext: '', torev: 105 }, 105), undefined)
  assert.equal(patrolRevision({ totext: 'draft' }, 105), undefined)
  assert.equal(patrolRevision({ 'totext-main': 'draft' }, 105), undefined)
  for (const value of [undefined, 0, -1, 1.2, '123']) {
    assert.equal(patrolRevision({}, value), undefined)
  }
})

test('looks up the exact unpatrolled revision by title and timestamp across continuation', async () => {
  const calls: Array<Record<string, string | number>> = []
  const target = { revid: 11, title: 'Example', timestamp: '2026-12-12T00:00:00Z' }
  assert.equal(await isUnpatrolled(async (params) => {
    calls.push(params)
    if (!params.rccontinue) {
      return { data: { continue: { continue: '||', rccontinue: 'first' }, query: { recentchanges: [{ revid: 12 }] } } }
    }
    return { data: { query: { recentchanges: [{ revid: 11, unpatrolled: true }] } } }
  }, target, () => true), true)
  assert.equal(calls.length, 2)
  assert.equal(calls[0].rctitle, target.title)
  assert.equal(calls[0].rcstart, target.timestamp)
  assert.equal(calls[0].rcend, target.timestamp)
  assert.equal(calls[0].rcshow, 'unpatrolled')
  assert.equal(calls[1].rccontinue, 'first')
})

test('requires an explicit unpatrolled flag, accepting boolean and legacy encodings', async () => {
  const target = { revid: 11, title: 'Example', timestamp: '2026-12-12T00:00:00Z' }
  for (const [flags, expected] of [
    [{ unpatrolled: true }, true],
    [{ unpatrolled: '' as const }, true],
    [{}, false],
    [{ unpatrolled: false, patrolled: false, autopatrolled: false }, false],
    [{ unpatrolled: true, patrolled: true }, false],
    [{ unpatrolled: true, autopatrolled: '' as const }, false],
  ] as const) {
    assert.equal(await isUnpatrolled(async () => ({
      data: { query: { recentchanges: [{ revid: 11, ...flags }] } },
    }), target, () => true), expected)
  }
})

test('ignores unrelated warnings but rejects warnings from recentchanges', async () => {
  const target = { revid: 11, title: 'Example', timestamp: '2026-12-12T00:00:00Z' }
  for (const [warnings, expected] of [
    [{ main: 'Unrelated deprecation' }, true],
    [[{ module: 'main' }], true],
    [{ recentchanges: 'Could not use the patrol filter' }, false],
    [[{ module: 'query+recentchanges' }], false],
  ] as const) {
    assert.equal(await isUnpatrolled(async () => ({
      data: { warnings, query: { recentchanges: [{ revid: 11, unpatrolled: true }] } },
    }), target, () => true), expected)
  }
})

test('compares own-revision identity safely when autopatrol is unavailable', async () => {
  const target = { revid: 11, title: 'Example', timestamp: '2026-12-12T00:00:00Z' }
  for (const [viewer, author, expected] of [
    [{ id: 42, name: 'Me' }, { userid: 42, user: 'Old name' }, false],
    [{ id: 42, name: 'Me' }, { userid: 100 }, true],
    [{ id: 42, name: 'Me' }, { userid: 0 }, true],
    [{ id: 42, name: 'Me' }, { userhidden: true }, false],
    [{ id: 0, name: '192.0.2.1' }, { userid: 0, user: '192.0.2.1' }, false],
    [{ id: 0, name: '192.0.2.1' }, { userid: 0, user: '192.0.2.2' }, true],
    [{ id: 0, name: '' }, { userid: 0, user: '192.0.2.2' }, false],
    [{ id: 0, name: '192.0.2.1' }, { userid: 0 }, false],
    [{ id: 0, name: '' }, { userid: 100 }, true],
  ] as const) {
    assert.equal(await isUnpatrolled(async ({ rcprop }) => {
      assert.match(String(rcprop), /\buserid\b/)
      return { data: { query: { recentchanges: [{ revid: 11, unpatrolled: true, ...author }] } } }
    }, target, () => true, viewer), expected)
  }
})
