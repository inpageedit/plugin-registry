import assert from 'node:assert/strict'
import { test } from 'node:test'
import { listMembers, previewMember, saveMember, waitForEditInterval } from '../src/batch.js'
import { planCategoryPatch, type NormalizeCategory } from '../src/category.js'

const normalize: NormalizeCategory = (raw) => {
  const match = /^(?:Category|分類|分类):(.+)$/i.exec(raw)
  return match ? { key: match[1].replace(/ /g, '_'), text: `Category:${match[1]}` } : undefined
}
const source = normalize('Category:Old')!
const target = normalize('Category:New')!
const member = { title: 'Example', pageid: 12 }
const text = 'Article\r\n [[分類:Old|  Exact sort key  ]] \r\n[[Category:Another]]\r\n'

test('moving a standalone category preserves the raw sort key, whitespace and other lines', () => {
  const result = planCategoryPatch(text, 'move', source, target, normalize)
  assert.equal(result?.text, text.replace('分類:Old', 'Category:New'))
  assert.equal(result?.after, '[[Category:New|  Exact sort key  ]]')
  assert.equal(planCategoryPatch(text, 'remove', source, undefined, normalize)?.text,
    'Article\r\n[[Category:Another]]\r\n')
  assert.equal(planCategoryPatch('Article', 'add', source, target, normalize)?.text, 'Article\n[[Category:New]]\n')
})

test('display links, inline links and ambiguous duplicates are never removed as standalone categories', () => {
  for (const body of ['[[:Category:Old]]', 'Words [[Category:Old]] more words',
    '[[Category:Old]]\n[[分類:Old|key]]']) {
    assert.equal(planCategoryPatch(body, 'remove', source, undefined, normalize), undefined)
  }
})

function mock(body: string, categories: string[][], overrides = {}) {
  const requests: Array<{ kind: string; params: Record<string, unknown>; options?: { shouldRetry(): boolean } }> = []
  const api = {
    async get(params: Record<string, unknown>) {
      requests.push({ kind: 'get', params })
      if (params.list === 'categorymembers') return {
        data: { query: { categorymembers: [member, { title: 'Template:Example', pageid: 13, ns: 10 }] }, continue: { continue: '-||', cmcontinue: 'abc' } },
      }
      return { data: { curtimestamp: '2026-12-12T00:00:00Z', query: { pages: [{
        ...member, ns: 0, actions: { edit: true }, ...overrides,
        revisions: [{ revid: 42, slots: { main: { contentmodel: 'wikitext', content: body } } }],
      }] } } }
    },
    async post(params: Record<string, unknown>) {
      requests.push({ kind: 'post', params })
      return { data: { parse: { categories: categories.shift()!.map(category => ({ category })) } } }
    },
    async postWithToken(token: string, params: Record<string, unknown>, options: { shouldRetry(): boolean }) {
      requests.push({ kind: token, params, options })
      return { data: { edit: { result: 'Success' } } }
    },
  } as unknown as Parameters<typeof previewMember>[0]
  return { api, requests }
}

test('read-only preview must explain the category change; save is bound to the checked revision and identity', async () => {
  const { api, requests } = mock(text, [['Old', 'Another'], ['New', 'Another']])
  const row = await previewMember(api, member, 'move', source, target, normalize, () => true)
  assert.ok(row)
  assert.deepEqual(requests.map(r => r.params.action), ['query', 'parse', 'parse'])
  await saveMember(api, row, 'Editor', 'Summary')
  const saved = requests.at(-1)!
  assert.equal(saved.kind, 'csrf')
  assert.equal(saved.options?.shouldRetry(), false)
  assert.deepEqual(saved.params, { action: 'edit', pageid: 12, text: row.text, summary: 'Summary',
    watchlist: 'nochange', baserevid: 42, starttimestamp: '2026-12-12T00:00:00Z', nocreate: true,
    assert: 'user', assertuser: 'Editor' })
})

test('inert or inherited categories, unchanged membership and unrelated parser effects are skipped', async () => {
  for (const [body, sets] of [
    ['<nowiki>\n[[Category:Old]]\n</nowiki>\n{{Template}}', [['Old'], ['Old']]],
    ['[[Category:Old]]\n{{Template}}', [['Old'], ['Old']]],
    ['[[Category:Old]]\n[[Category:Another]]', [['Old', 'Another'], ['New']]],
    ['[[Category:Old]]', [['Old', 'New']]],
  ] as const) {
    const { api } = mock(body, sets.map(set => [...set]))
    assert.equal(await previewMember(api, member, 'move', source, target, normalize, () => true), undefined)
  }
})

test('permissions, redirects, moved titles, templates and closing the modal prevent preview writes', async () => {
  for (const overrides of [{ actions: { edit: false } }, { redirect: true }, { title: 'Moved' }, { ns: 10 }]) {
    const { api, requests } = mock(text, [], overrides)
    assert.equal(await previewMember(api, member, 'add', source, target, normalize, () => true), undefined)
    assert.equal(requests.length, 1)
  }
  const { api, requests } = mock(text, [])
  assert.equal(await previewMember(api, member, 'add', source, target, normalize, () => false), undefined)
  assert.equal(requests.length, 1)
})

test('member paging forwards continuation and filters templates', async () => {
  const { api, requests } = mock('', [])
  const page = await listMembers(api, source)
  assert.deepEqual(page.members, [member])
  await listMembers(api, source, page.cursor)
  assert.equal(requests[1].params.cmtitle, 'Category:Old')
  assert.equal(requests[1].params.cmcontinue, 'abc')
})

test('edit delay can be disabled and stopping the batch cancels the wait', async () => {
  const controller = new AbortController()
  assert.equal(await waitForEditInterval(0, controller.signal), true)
  const pending = waitForEditInterval(60, controller.signal)
  controller.abort()
  assert.equal(await pending, false)
  assert.equal(await waitForEditInterval(0, controller.signal), false)
})
