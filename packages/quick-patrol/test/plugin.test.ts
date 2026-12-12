import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { InPageEdit } from '@inpageedit/core'
import plugin from '../src/index.js'

type Params = { action: string; revid: number }
type Button = {
  id: string
  hidden: boolean
  style: { display: string; removeProperty: () => void }
  isConnected: boolean
  disabled: boolean
  textContent: string
  click: () => Promise<void>
}

function fixture(
  send: (params: Params) => Promise<unknown>,
  getChanges = async (): Promise<unknown> => ({
    data: { query: { recentchanges: [{ revid: 11, unpatrolled: true }, { revid: 12, unpatrolled: true }] } },
  }),
  translations: Promise<void> = Promise.resolve()
) {
  let allowed = true
  let load: ((data: unknown) => void) | undefined
  let dispose: (() => void) | undefined
  let windowId = 0
  const notices: Array<{ type: string; title: string }> = []
  const calls: Array<{ token: string; params: Params }> = []
  const ctx = {
    wiki: { hasRight: (right: string) => right === 'patrol' && allowed },
    api: {
      get: getChanges,
      postWithToken: (token: string, params: Params) => {
        calls.push({ token, params })
        return send(params)
      },
    },
    modal: { notify: (type: string, { title }: { title: string }) => notices.push({ type, title }) },
    $: (key: string, params: { revision?: number }) =>
      key + (params.revision ? ':' + params.revision : ''),
    i18n: { define: () => translations },
    effect: (run: () => () => void) => { dispose = run() },
    on: (event: string, handler: typeof load) => {
      assert.equal(event, 'quick-diff-ui/loaded')
      load = handler
    },
  } as unknown as InPageEdit
  plugin.apply(ctx)
  function newModal() {
    let button: Button | undefined
    let destroy: (() => void) | undefined
    const modal = {
      modalId: ++windowId,
      Event: { Destroy: 'destroy' },
      isDestroyed: false,
      on: (_event: string, handler: () => void) => {
        destroy = handler
        return () => { destroy = undefined }
      },
      removeButton: () => {
        if (button) button.isConnected = false
        button = undefined
      },
      get$buttons: () => ({ querySelectorAll: () => button ? [button] : [] }),
      addButton: (options: { id: string; label: string; method: (this: Button) => Promise<void> }) => {
        const created: Button = {
          id: options.id,
          hidden: false,
          style: { display: '', removeProperty: () => { created.style.display = '' } },
          isConnected: true,
          disabled: false,
          textContent: options.label,
          click: () => options.method.call(created),
        }
        button = created
      },
    }
    return {
      load(revid: number | undefined, options: object = { fromrev: 10, torelative: 'next' }) {
        load?.({ modal, options, compare: { torevid: revid, totitle: 'Example', totimestamp: '2026-12-12T00:00:00Z' } })
      },
      get button() { return button },
      close() {
        modal.isDestroyed = true
        modal.removeButton()
        destroy?.()
      },
    }
  }
  return { calls, notices, setAllowed(value: boolean) { allowed = value }, newModal, dispose: () => dispose?.() }
}

const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

test('an eligible diff only patrols its resolved right revision on explicit click', async () => {
  const h = fixture(async () => ({ data: { patrol: { rcid: 20 } } }))
  const w = h.newModal()
  h.setAllowed(false)
  w.load(11)
  assert.equal(w.button, undefined)
  h.setAllowed(true)
  w.load(11, { fromtext: 'draft' })
  assert.equal(w.button, undefined)
  w.load(11)
  assert.deepEqual(h.calls, [])
  const button = w.button!
  assert.equal(button.hidden, true)
  await button.click()
  assert.deepEqual(h.calls, [])
  await settle()
  assert.equal(button.hidden, false)
  await button.click()
  assert.deepEqual(h.calls, [{ token: 'patrol', params: { action: 'patrol', revid: 11 } }])
  assert.equal(w.button, undefined)
  assert.deepEqual(h.notices, [{ type: 'success', title: 'quick-patrol.success:11' }])
  await button.click()
  assert.equal(h.calls.length, 1)
  h.dispose()
  assert.equal(w.button, undefined)
})

test('a failed request allows retry and must not affect a newer diff in the same modal', async () => {
  let fail: ((reason: Error) => void) | undefined
  const h = fixture(async (p) => {
    if (p.revid === 11) return new Promise((_, reject) => { fail = reject })
    throw new Error('No recent-change entry')
  })
  const w = h.newModal()
  w.load(11)
  await settle()
  const previous = w.button!
  const first = previous.click()
  await previous.click()
  assert.equal(h.calls.length, 1)
  w.load(12)
  fail?.(new Error('Timed out'))
  await first
  await settle()
  const next = w.button!
  assert.equal(next.disabled, false)
  assert.equal(next.textContent, 'quick-patrol.patrol')
  await next.click()
  assert.equal(next.disabled, false)
  assert.match(h.notices.at(-1)?.title ?? '', /failed:12$/)
  w.close()
  await next.click()
  assert.equal(h.calls.length, 2)
})

test('does not display the action for already patrolled, absent or unknown revisions', async () => {
  for (const reply of [
    async () => ({ data: { query: { recentchanges: [{ revid: 11, patrolled: true }] } } }),
    async () => ({ data: { query: { recentchanges: [{ revid: 12, unpatrolled: true }] } } }),
    async () => ({ data: { query: { recentchanges: [{
      revid: 11, unpatrolled: false, patrolled: false, autopatrolled: false,
    }] } } }),
    async () => ({ data: { warnings: { recentchanges: 'Unsupported filter' },
      query: { recentchanges: [{ revid: 11, unpatrolled: true }] } } }),
    async () => { throw new Error('Network error') },
  ]) {
    const h = fixture(async () => { throw new Error('Unexpected write') }, reply)
    const w = h.newModal()
    w.load(11)
    assert.equal(w.button?.hidden, true)
    await settle()
    assert.equal(w.button, undefined)
    assert.deepEqual(h.calls, [])
  }
})

test('a late recent changes response from the previous diff cannot show its button', async () => {
  const resolve: Array<(data: unknown) => void> = []
  const h = fixture(async () => { throw new Error('Unexpected write') }, () =>
    new Promise((done) => resolve.push(done))
  )
  const w = h.newModal()
  w.load(11)
  const previous = w.button!
  w.load(12)
  resolve[0]({ data: { query: { recentchanges: [{ revid: 11, unpatrolled: true }] } } })
  await settle()
  assert.equal(previous.isConnected, false)
  assert.equal(w.button?.hidden, true)
  resolve[1]({ data: { query: { recentchanges: [{ revid: 12, unpatrolled: true }] } } })
  await settle()
  assert.equal(w.button?.hidden, false)
  assert.deepEqual(h.calls, [])
})

test('does not show an untranslated button while localization is loading', async () => {
  let loadTranslations!: () => void
  const translations = new Promise<void>((resolve) => { loadTranslations = resolve })
  const h = fixture(async () => { throw new Error('Unexpected write') }, undefined, translations)
  const w = h.newModal()
  w.load(11)
  await settle()
  assert.equal(w.button?.hidden, true)
  assert.equal(w.button?.textContent, '')
  loadTranslations()
  await settle()
  assert.equal(w.button?.hidden, false)
  assert.equal(w.button?.textContent, 'quick-patrol.patrol')
})
