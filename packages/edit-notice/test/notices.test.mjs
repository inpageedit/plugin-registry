import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createNoticeLoader, editNoticeKeys } from '../src/notices.ts'

function legacyWiki(onMessages) {
  const requests = []
  function request(method) {
    return async (params) => {
      requests.push({ method, ...params })
      if (params.action === 'visualeditor') {
        throw Object.assign(new Error('No VisualEditor'), { code: 'unknown_action' })
      }
      if (params.action === 'parse') return { data: { parse: { text: params.text } } }
      return { data: onMessages(params) }
    }
  }
  const load = createNoticeLoader({
    wiki: { namespaces: { 2: { subpages: true } } },
    api: { get: request('GET'), post: request('POST') },
  })
  return { load, requests }
}

test('root-namespace colons are preserved and slashes become hyphens', () => {
  assert.deepEqual([...editNoticeKeys('Unknown:A/B', 0, false)], [
    ['editnotice-0', 'namespace'],
    ['editnotice-0-Unknown:A-B', 'page'],
  ])
})

test('short queries use GET and continuation is sent back to MediaWiki', async () => {
  const { load, requests } = legacyWiki(({ amfrom }) => amfrom ? {
    query: { allmessages: [{ name: 'editnotice-2-A', content: 'PAGE' }] },
  } : {
    query: { allmessages: [{ name: 'editnotice-2', content: 'NAMESPACE' }] },
    continue: { amfrom: 'editnotice-2-A', continue: '-||' },
  })
  const html = await load({ title: 'User:A', ns: 2 }, new AbortController().signal)
  assert.deepEqual(requests.map(({ action, method }) => [action, method]), [
    ['visualeditor', 'GET'], ['query', 'GET'], ['query', 'GET'], ['parse', 'POST'],
  ])
  assert.equal(requests[2].amfrom, 'editnotice-2-A')
  assert.equal(requests[2].continue, '-||')
  assert.ok(html.indexOf('NAMESPACE') < html.indexOf('PAGE'))
})

test('deep non-ASCII subpages use bounded read-only POST batches and one parse', async () => {
  const { load, requests } = legacyWiki(({ ammessages }) => ({
    query: { allmessages: ammessages.split('|').reverse().map((name) => ({ name, content: name })) },
  }))
  const title = 'User:' + Array(55).fill('頁').join('/')
  const html = await load({ title, ns: 2 }, new AbortController().signal)
  const queries = requests.filter(({ action }) => action === 'query')
  assert.deepEqual(queries.map(({ ammessages }) => ammessages.split('|').length), [50, 6])
  assert.ok(queries.every(({ method }) => method === 'POST'))
  const parses = requests.filter(({ action }) => action === 'parse')
  assert.equal(parses.length, 1)
  assert.equal(parses[0].contentmodel, 'wikitext')
  assert.equal(html.match(/class="mw-editnotice /g).length, 56)
})

test('repeated continuation fails without parsing partial results', async () => {
  const { load, requests } = legacyWiki(() => ({
    query: { allmessages: [{ name: 'editnotice-2', content: 'NAMESPACE' }] },
    continue: { amfrom: 'editnotice-2-A', continue: '-||' },
  }))
  await assert.rejects(
    load({ title: 'User:A', ns: 2 }, new AbortController().signal),
    /Repeated allmessages continuation/,
  )
  assert.equal(requests.some(({ action }) => action === 'parse'), false)
})

function wikiWithVeError(error) {
  const probes = []
  const load = createNoticeLoader({
    wiki: { namespaces: {} },
    api: {
      async get(params) {
        if (params.action === 'visualeditor') {
          probes.push(params)
          throw error
        }
        return { data: { query: { allmessages: [] } } }
      },
    },
  })
  const open = (title) => load({ title, ns: 0 }, new AbortController().signal)
  return { open, probes }
}

test('structured modern missing-action error skips later VE probes', async () => {
  const { open, probes } = wikiWithVeError({
    code: 'badvalue',
    firstError: { params: [{ plaintext: 'action' }, { plaintext: 'visualeditor' }] },
  })
  await open('First')
  await open('Second')
  assert.equal(probes.length, 1)
  assert.equal(probes[0].errorformat, 'raw')
})

test('legacy badvalue text also identifies an unavailable VE action', async () => {
  const { open, probes } = wikiWithVeError({
    code: 'badvalue',
    message: 'Unrecognized value for parameter "action": visualeditor.',
  })
  await open('First')
  await open('Second')
  assert.equal(probes.length, 1)
})

test('a bad section or old revision does not disable VE', async () => {
  for (const parameter of ['section', 'oldid']) {
    const { open, probes } = wikiWithVeError({
      code: 'badvalue',
      firstError: { params: [{ plaintext: parameter }, { plaintext: '2' }] },
    })
    await open('First')
    await open('Second')
    assert.equal(probes.length, 2)
  }
})
