import assert from 'node:assert/strict'
import { setImmediate } from 'node:timers/promises'
import { test } from 'node:test'
import plugin from '../src/index.js'
import { fetchSettings, parseSettings, parseSource, TTL } from '../src/source.js'

const url = 'https://example.org/index.php?action=raw'
const previous = { 'quickEdit.minor': false }
const next = { 'quickEdit.minor': true, 'loader.quickEdit': true }

function fixture(entry?: { value: unknown; time: number }, cooldown = false) {
  const calls: unknown[] = []
  let dispose = () => {}
  const ctx = {
    Schema: { object: () => ({}), string: () => ({ default: () => ({}) }) },
    i18n: { define: () => {} },
    logger: () => ({ warn: () => calls.push('warn') }),
    wiki: { userInfo: { id: 1, name: 'User' } },
    preferences: {
      define: () => ({ get: () => url }),
      lock: (namespace: string, values: unknown) => calls.push(['lock', namespace, values]),
    },
    storage: {
      createDatabase: (name: string) => ({
        get: async () => cooldown,
        getEntry: async () => entry,
        set: async (_key: string, value: unknown) => calls.push([name, value]),
      }),
    },
    effect: (fn: () => () => void) => { dispose = fn() },
  }
  return {
    calls,
    start: () => plugin.apply(ctx as unknown as Parameters<typeof plugin.apply>[0]),
    dispose: () => dispose(),
  }
}

test('only accepts a direct HTTPS URL and supported data', () => {
  assert.equal(parseSource(url).href, url)
  for (const rejected of ['http://example.org/data', 'https://a:b@example.org/', 'https://example.org/#data']) {
    assert.throws(() => parseSource(rejected))
  }
  assert.deepEqual(parseSettings(next), { 'quickEdit.minor': true })
  assert.throws(() => parseSettings({ 'quickEdit.minor': 'true' }))
  assert.throws(() => parseSettings([]))
})

test('size limit rejects oversized responses', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('a'.repeat(256 * 1024 + 1)))
  await assert.rejects(fetchSettings(new URL(url), new AbortController().signal), RangeError)
})

test('first load does not return a startup promise, then locks only allowed values', async (t) => {
  let finish!: (response: Response) => void
  const fetch = t.mock.method(globalThis, 'fetch', () => new Promise<Response>((resolve) => { finish = resolve }))
  const f = fixture()
  assert.equal(f.start(), undefined)
  await setImmediate()
  assert.deepEqual(f.calls, [])
  assert.equal(fetch.mock.calls[0].arguments[0], url)
  const options = fetch.mock.calls[0].arguments[1]
  assert.ok(options)
  assert.equal(options.credentials, 'omit')
  assert.equal(options.redirect, 'error')
  finish(Response.json(next))
  await setImmediate()
  assert.deepEqual(f.calls, [
    ['lock', 'quickEdit', { minor: true }],
    ['remotePreferences', { 'quickEdit.minor': true }],
  ])
})

test('fresh cache and failed-source cooldown both skip network', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(next))
  const fresh = fixture({ value: previous, time: Date.now() })
  fresh.start()
  fixture(undefined, true).start()
  await setImmediate()
  assert.equal(fetch.mock.calls.length, 0)
  assert.deepEqual(fresh.calls, [['lock', 'quickEdit', { minor: false }]])
})

test('stale cache works first; a background refresh is saved for the next load', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json(next))
  const stale = fixture({ value: previous, time: Date.now() - TTL })
  stale.start()
  await setImmediate()
  assert.deepEqual(stale.calls, [
    ['lock', 'quickEdit', { minor: false }],
    ['remotePreferences', { 'quickEdit.minor': true }],
  ])
})

test('request failure does not replace the last successful payload', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }))
  const stale = fixture({ value: previous, time: Date.now() - TTL })
  stale.start()
  await setImmediate()
  assert.deepEqual(stale.calls, [
    ['lock', 'quickEdit', { minor: false }],
    ['remotePreferences-retry', true],
  ])
})

test('a disposed plugin does not install late locks', async (t) => {
  let finish!: (response: Response) => void
  t.mock.method(globalThis, 'fetch', () => new Promise<Response>((resolve) => { finish = resolve }))
  const f = fixture()
  f.start()
  await setImmediate()
  f.dispose()
  finish(Response.json(next))
  await setImmediate()
  assert.deepEqual(f.calls, [])
})
