import assert from 'node:assert/strict'
import { test } from 'node:test'
import plugin from '../dist/index.mjs'

function setup(api, revision = { id: 10, isOld: true }) {
  const events = new Map()
  let destroy
  const ctx = {
    api,
    on: (event, listener) => events.set(event, listener),
    effect: (effect) => effect(),
  }
  const view = {
    session: { page: { isNew: false }, revision },
    modal: { Event: { Destroy: 'destroy' }, on: (_event, callback) => { destroy = callback } },
  }
  plugin.apply(ctx)
  events.get('quick-edit-ui/opened')(view)
  function load(kind, target = { revision: 10 }, cursor, limit = 50) {
    const payload = { kind, target, cursor, limit, load: async () => 'native' }
    events.get('quick-usage/load')(payload)
    return payload.load()
  }
  return { view, destroy, load, conflict: () => events.get('quick-edit-ui/conflict')(view) }
}

const templates = [{ ns: 10, title: 'Template:Old' }]
const usage = { data: { parse: { templates, images: ['B.png', 'A.png', 'A.png'] } } }

test('native tabs lazily share one parse; only a matching old edit is overridden', async () => {
  const calls = []
  const metadata = []
  const session = setup({
    get: async (params) => { calls.push(params); return usage },
    post: async (params) => {
      metadata.push(params)
      const title = params.titles === 'File:A.png' ? '檔案:A.png' : '檔案:B.png'
      return { data: { query: { pages: [{ title, imageinfo: [{ thumburl: 'https://wiki.invalid/thumb' }] }] } } }
    },
  })
  assert.equal(calls.length, 0)
  assert.equal(await session.load('backlinks'), 'native')
  assert.equal(await session.load('templates', {}), 'native')
  assert.equal(await session.load('images', { revision: 20 }), 'native')
  const [entries, first] = await Promise.all([session.load('templates'), session.load('files', undefined, undefined, 1)])
  assert.deepEqual(entries, templates)
  assert.deepEqual(calls, [{ action: 'parse', oldid: 10, prop: 'templates|images', formatversion: 2 }])
  assert.equal(metadata[0].titles, 'File:A.png')
  assert.equal(first.files[0].title, '檔案:A.png')
  assert.equal(first.files[0].thumbUrl, 'https://wiki.invalid/thumb')
  const last = await session.load('files', undefined, first.cursor, 1)
  assert.equal(metadata[1].titles, 'File:B.png')
  assert.equal(last.cursor, undefined)
  assert.equal(calls.length, 1)
  session.destroy()
  assert.equal(await session.load('templates'), 'native')
})

test('clear a failed parse and discard the cache when a conflict refreshes to latest', async () => {
  const calls = []
  const session = setup({
    get: async (_params, { signal }) => {
      calls.push(signal)
      if (calls.length === 1) throw new Error('temporary')
      return usage
    },
  })
  await assert.rejects(session.load('templates'), /temporary/)
  assert.deepEqual(await session.load('images'), [
    { ns: 6, title: 'File:A.png' }, { ns: 6, title: 'File:B.png' },
  ])
  session.view.session.revision = { id: 11, isOld: false }
  session.conflict()
  assert.equal(calls.length, 2)
  assert.equal(calls[1].aborted, true)
  assert.equal(await session.load('templates'), 'native')
})

test('a parse that resolves after the last old edit closes cannot publish stale data', async () => {
  let resolve
  const session = setup({ get: () => new Promise((done) => { resolve = done }) })
  const request = session.load('templates')
  session.destroy()
  resolve(usage)
  await assert.rejects(request, { name: 'AbortError' })
})
