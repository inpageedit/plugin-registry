import assert from 'node:assert/strict'
import { test } from 'node:test'
import { literalReplace, readTitles, reviewArticle, saveArticle, waitBetweenEdits } from '../src/batch.js'

test('reads normalized unique explicitly entered titles', () => {
  const normalize = (text: string) => text.includes('#') ? undefined : text.replace(/_/g, ' ')
  assert.deepEqual(readTitles('Red_fox\r\nRed fox\n\nTalk:Red_fox', normalize).titles, ['Red fox', 'Talk:Red fox'])
  assert.equal(readTitles('Red fox\nTalk:Red fox#Heading', normalize).invalid, 'Talk:Red fox#Heading')
})

test('literal and case-sensitive, preserving replacement tokens and unaffected source', () => {
  assert.deepEqual(literalReplace('A+ a+ A+', 'A+', '$&'), {
    after: '$& a+ $&', matches: [{ start: 0, end: 2 }, { start: 6, end: 8 }],
  })
  assert.equal(literalReplace('abc\nABC', 'bc\nA', '')?.after, 'aBC')
  assert.equal(literalReplace('abc', '', 'x'), undefined)
  assert.equal(literalReplace('abc', 'a', 'a'), undefined)
  assert.throws(() => literalReplace('x'.repeat(5001), 'x', 'y'))
})

const article = { ns: 0, title: 'Example', pageid: 14, actions: { edit: true },
  revisions: [{ revid: 91, slots: { main: { content: 'old old', contentmodel: 'wikitext' } } }] }
const begunAt = '2026-12-12T00:00:00Z'
function fixture(page = article, result = 'Success') {
  let query: Record<string, unknown> | undefined
  let final: Record<string, unknown> | undefined
  let token: string | undefined
  let retriesAllowed: boolean | undefined
  const api = {
    async get(params: Record<string, unknown>) {
      query = params
      return { data: { curtimestamp: begunAt, query: { pages: [page] } } }
    },
    async postWithToken(name: string, params: Record<string, unknown>, options: { shouldRetry: () => boolean }) {
      token = name
      final = params
      retriesAllowed = options.shouldRetry()
      return { data: { edit: { result, pageid: 14 } } }
    },
  } as unknown as Parameters<typeof reviewArticle>[0]
  return { api, query: () => query, captured: () => ({ token, final, retriesAllowed }) }
}

test('previews only eligible existing wikitext pages and does not write on preview', async () => {
  const { api, captured } = fixture()
  assert.equal((await reviewArticle(api, 'Example', 'old', 'new'))?.replacement.after, 'new new')
  assert.equal(captured().final, undefined)
  for (const page of [{ ...article, pageid: 0 }, { ...article, actions: { edit: false } },
    { ...article, revisions: [] },
    { ...article, revisions: [{ revid: 91, slots: { main: { content: 'old', contentmodel: 'javascript' } } }] }]) {
    assert.equal(await reviewArticle(fixture(page).api, 'Example', 'old', 'new'), undefined)
  }
})

test('previews titles outside the main namespace and edits a redirect without following it', async () => {
  const talk = { ...article, ns: 1, title: 'Talk:Example' }
  assert.equal((await reviewArticle(fixture(talk).api, talk.title, 'old', 'new'))?.title, talk.title)

  const redirect = { ...article, title: 'Example redirect', redirect: true,
    revisions: [{ revid: 91, slots: { main: { content: '#REDIRECT [[Old target]]', contentmodel: 'wikitext' } } }] }
  const { api, captured, query } = fixture(redirect)
  const preview = await reviewArticle(api, redirect.title, 'Old target', 'New target')
  assert.ok(preview)
  assert.equal(query()?.titles, redirect.title)
  assert.equal(query()?.redirects, undefined)
  assert.equal(captured().final, undefined)
  await saveArticle(api, preview, 'Editor', 'Retarget redirect')
  assert.equal(captured().final?.pageid, redirect.pageid)
  assert.equal(captured().final?.text, '#REDIRECT [[New target]]')
})

test('writes the exact previewed source with a revision and account assertion, no retries or creation', async () => {
  const { api, captured } = fixture()
  const preview = await reviewArticle(api, 'Example', 'old', 'new')
  assert.ok(preview)
  await saveArticle(api, preview, 'Editor', 'Literal edit')
  assert.deepEqual(captured(), { token: 'csrf', retriesAllowed: false, final: {
    action: 'edit', pageid: 14, baserevid: 91, starttimestamp: begunAt, text: 'new new', summary: 'Literal edit',
    nocreate: true, watchlist: 'nochange', assert: 'user', assertuser: 'Editor',
  } })
  await assert.rejects(saveArticle(fixture(article, 'Failure').api, preview, 'Editor', 'Literal edit'))
})

test('zero delay is allowed and cancellation clears a scheduled wait', async () => {
  const controller = new AbortController()
  assert.equal(await waitBetweenEdits(0, controller.signal), true)
  const pending = waitBetweenEdits(60, controller.signal)
  controller.abort()
  assert.equal(await pending, false)
  assert.equal(await waitBetweenEdits(0, controller.signal), false)
})
