import assert from 'node:assert/strict'
import { test } from 'node:test'
import { applySelections, linkCandidates, plainLinks } from '../src/links.js'
import { existingTargets, listBacklinks, loadSource } from '../src/wiki.js'

test('finds only simple direct wikilinks outside comments, templates and parser extension blocks', () => {
  const text = [
    'A [[Mercury]]. [[Mercury|the planet]] and [[Mercury#History]].',
    '<!-- [[Mercury]] --> <nowiki>[[Mercury]]</nowiki>',
    '{{t|{{nested|[[Mercury]]}}}} <ref>[[Mercury]]</ref>',
    '<div data-x="[[Mercury]]">[[Venus]]</div>',
    '[[File:X.png|caption [[Mercury]]]] [[Mercury|]] [[:Category:Mercury]]',
    '<syntaxhighlight lang="js">[[Mercury]]</syntaxhighlight>',
    '<!-- incomplete [[Mercury]]',
  ].join('\n')
  assert.deepEqual(plainLinks(text).map(({ target, label }) => [target, label]), [
    ['Mercury', undefined], ['Mercury', 'the planet'], ['Venus', undefined],
  ])
})

test('updates only selected occurrences and retains displayed labels', () => {
  const text = '[[Mercury|Planet]] · [[Mercury]] · [[Mercury_(name)]]'
  const links = plainLinks(text)
  assert.equal(applySelections(text, [
    { link: links[0], target: 'Mercury (planet)' }, { link: links[2], target: 'Mercury (surname)' },
  ]), '[[Mercury (planet)|Planet]] · [[Mercury]] · [[Mercury (surname)|Mercury (name)]]')
})

test('omits an explicit label only when it exactly matches the new title', () => {
  const text = '[[Mercury|Mercury (planet)]] [[Mercury|mercury (planet)]]'
  const changes = plainLinks(text).map(link => ({ link, target: 'Mercury (planet)' }))
  assert.equal(applySelections(text, changes), '[[Mercury (planet)]] [[Mercury (planet)|mercury (planet)]]')
})

test('suggests the first plain article link from each bullet, not hatnotes, related links or the dab page itself', () => {
  const text = 'See [[Other]]\n* [[Mercury (planet)]], see [[Planet]]\n** [[Mercury (element)|Metal]]\n' +
    '* [[Mercury (planet)]]\n* [[Mercury]]\n* <nowiki>[[Mercury (band)]]</nowiki>'
  assert.deepEqual(linkCandidates(text, 'Mercury', s => s), ['Mercury (planet)', 'Mercury (element)'])
})

function mock(replies: unknown[]) {
  const requests: Array<Record<string, unknown>> = []
  const api = { async get(params: Record<string, unknown>) {
    requests.push(params)
    return { data: replies.shift() }
  } } as unknown as Parameters<typeof loadSource>[0]
  return { api, requests }
}

test('reads the public disambiguation flag without a site-specific category and skips unreadable source text', async () => {
  const page = { pageid: 1, ns: 0, title: 'Mercury', pageprops: { disambiguation: '' },
    revisions: [{ revid: 42, slots: { main: { contentmodel: 'wikitext', content: '* [[Mercury (planet)]]' } } }] }
  const { api, requests } = mock([{ query: { pages: [page] } }, { query: { pages: [{ ...page, revisions: [] }] } }])
  assert.equal((await loadSource(api, { title: 'Mercury' }))?.isDisambiguation, true)
  assert.equal(await loadSource(api, { pageid: 1 }), undefined)
  assert.equal(requests[1].pageids, 1)
})

test('direct backlinks are paginated; chosen targets must be existing standalone articles', async () => {
  const cursor = { continue: '-||', blcontinue: 'page2' }
  const { api, requests } = mock([
    { query: { backlinks: [{ pageid: 4, title: 'Planet' }] }, continue: cursor },
    { query: { pages: [
      { pageid: 3, title: 'Mercury (planet)', ns: 0 },
      { pageid: 2, title: 'Mercury', ns: 0, pageprops: { disambiguation: '' } },
      { pageid: 7, title: 'Mercury planet', ns: 0, redirect: true },
      { title: 'Missing', ns: 0, missing: true },
    ] } },
  ])
  assert.deepEqual((await listBacklinks(api, 1, cursor)).cursor, cursor)
  assert.equal(requests[0].blpageid, 1)
  assert.equal(requests[0].blfilterredir, 'nonredirects')
  assert.equal(requests[0].blcontinue, 'page2')
  assert.deepEqual([...(await existingTargets(api, ['Mercury (planet)', 'Mercury', 'Mercury planet', 'Missing']))!], ['Mercury (planet)'])
})
