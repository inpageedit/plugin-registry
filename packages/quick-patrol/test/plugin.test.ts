import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { InPageEdit } from '@inpageedit/core'
import plugin from '../src/index.js'

type Params = { action: string; revid: number }
type Button = {
  id: string
  isConnected: boolean
  disabled: boolean
  textContent: string
  click: () => Promise<void>
}

function fixture(
  send: (params: Params) => Promise<unknown>,
  getChanges = async (): Promise<unknown> => ({
    data: { query: { recentchanges: [{ revid: 11, unpatrolled: true, userid: 100 }, { revid: 12, unpatrolled: true, userid: 100 }] } },
  }),
  translations: Promise<void> = Promise.resolve()
) {
  let allowed = true
  let autopatrol = false
  let load: ((data: unknown) => void) | undefined
  let dispose: (() => void) | undefined
  let windowId = 0
  const notices: Array<{ type: string; title: string }> = []
  const calls: Array<{ token: string; params: Params }> = []
  const ctx = {
    wiki: {
      userInfo: { id: 42, name: 'Reviewer' },
      hasRight: (right: string) => right === 'patrol' ? allowed : right === 'autopatrol' && autopatrol,
    },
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
  function newModal(hasOriginalCompare = false) {
    const footer = { style: { display: hasOriginalCompare ? '' : 'none' } }
    const content = { firstElementChild: {} }
    let hasOtherButton = hasOriginalCompare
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
      removeButton: (target: string) => {
        if (button && (target === button.id || target === '*')) {
          button.isConnected = false
          button = undefined
        }
      },
      get$content: () => content,
      get$buttons: (side?: string) => side === 'leftButtons'
        ? { childElementCount: button ? 1 : 0 }
        : side === 'rightButtons' ? { childElementCount: hasOtherButton ? 1 : 0 } : footer,
      addButton: (options: { id: string; label: string; method: (this: Button) => Promise<void> }) => {
        const created: Button = {
          id: options.id,
          isConnected: true,
          disabled: false,
          textContent: options.label,
          click: () => options.method.call(created),
        }
        button = created
        footer.style.display = ''
      },
    }
    return {
      load(revid: number | undefined, options: object = { fromrev: 10, torelative: 'next' }) {
        this.navigate()
        hasOtherButton = hasOriginalCompare
        if (hasOtherButton) footer.style.display = ''
        load?.({ modal, options, compare: { torevid: revid, totitle: 'Example', totimestamp: '2026-12-12T00:00:00Z' } })
      },
      navigate() {
        content.firstElementChild = {}
        modal.removeButton('*')
        hasOtherButton = false
        footer.style.display = 'none'
      },
      get button() { return button },
      get footerVisible() { return footer.style.display !== 'none' },
      close() {
        modal.isDestroyed = true
        modal.removeButton('*')
        destroy?.()
      },
    }
  }
  return {
    calls, notices, newModal,
    setAllowed(value: boolean) { allowed = value },
    setAutopatrol(value: boolean) { autopatrol = value },
    dispose: () => dispose?.(),
  }
}

function assertNoButton(view: { readonly button?: Button }) {
  assert.equal(view.button, undefined)
}

const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

test('an eligible diff only patrols its resolved right revision on explicit click', async () => {
  const h = fixture(async () => ({ data: { patrol: { rcid: 20 } } }))
  const w = h.newModal()
  h.setAllowed(false)
  w.load(11)
  assertNoButton(w)
  h.setAllowed(true)
  w.load(11, { fromtext: 'draft' })
  assertNoButton(w)
  w.load(11)
  assert.deepEqual(h.calls, [])
  assertNoButton(w)
  assert.equal(w.footerVisible, false)
  await settle()
  const button = w.button!
  assert.equal(button.textContent, 'quick-patrol.patrol')
  assert.equal(w.footerVisible, true)
  await button.click()
  assert.deepEqual(h.calls, [{ token: 'patrol', params: { action: 'patrol', revid: 11 } }])
  assertNoButton(w)
  assert.equal(w.footerVisible, false)
  assert.deepEqual(h.notices, [{ type: 'success', title: 'quick-patrol.success:11' }])
  await button.click()
  assert.equal(h.calls.length, 1)
  h.dispose()
  assertNoButton(w)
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
    async () => ({ data: { query: { recentchanges: [{ revid: 12, unpatrolled: true, userid: 100 }] } } }),
    async () => ({ data: { query: { recentchanges: [{
      revid: 11, unpatrolled: false, patrolled: false, autopatrolled: false,
    }] } } }),
    async () => ({ data: { warnings: { recentchanges: 'Unsupported filter' },
      query: { recentchanges: [{ revid: 11, unpatrolled: true, userid: 100 }] } } }),
    async () => { throw new Error('Network error') },
  ]) {
    const h = fixture(async () => { throw new Error('Unexpected write') }, reply)
    const w = h.newModal()
    w.load(11)
    assertNoButton(w)
    await settle()
    assertNoButton(w)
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
  w.load(12)
  resolve[0]({ data: { query: { recentchanges: [{ revid: 11, unpatrolled: true, userid: 100 }] } } })
  await settle()
  assertNoButton(w)
  resolve[1]({ data: { query: { recentchanges: [{ revid: 12, unpatrolled: true, userid: 100 }] } } })
  await settle()
  assert.equal(w.button?.textContent, 'quick-patrol.patrol')
  assert.deepEqual(h.calls, [])
})

test('does not show an untranslated button while localization is loading', async () => {
  let loadTranslations!: () => void
  const translations = new Promise<void>((resolve) => { loadTranslations = resolve })
  const h = fixture(async () => { throw new Error('Unexpected write') }, undefined, translations)
  const w = h.newModal()
  w.load(11)
  await settle()
  assertNoButton(w)
  assert.equal(w.footerVisible, false)
  loadTranslations()
  await settle()
  assert.equal(w.button?.textContent, 'quick-patrol.patrol')
})

test('does not mount an obsolete button while the next comparison is still loading', async () => {
  let reply!: (data: unknown) => void
  const h = fixture(async () => { throw new Error('Unexpected write') }, () =>
    new Promise((done) => { reply = done })
  )
  const w = h.newModal()
  w.load(11)
  w.navigate()
  reply({ data: { query: { recentchanges: [{ revid: 11, unpatrolled: true, userid: 100 }] } } })
  await settle()
  assertNoButton(w)
  assert.equal(w.footerVisible, false)
})

test('removes the action from all views of that revision without hiding other footer actions', async () => {
  const h = fixture(async () => ({ data: { patrol: { rcid: 20 } } }))
  const lone = h.newModal()
  const original = h.newModal(true)
  lone.load(11)
  original.load(11)
  await settle()
  await lone.button!.click()
  assert.equal(lone.button, undefined)
  assert.equal(original.button, undefined)
  assert.equal(lone.footerVisible, false)
  assert.equal(original.footerVisible, true)
})

test('own unpatrolled revisions require autopatrol before a button is added', async () => {
  const get = async () => ({
    data: { query: { recentchanges: [{ revid: 11, unpatrolled: true, userid: 42 }] } },
  })
  const h = fixture(async () => { throw new Error('Unexpected write') }, get)
  const w = h.newModal()
  w.load(11)
  await settle()
  assertNoButton(w)
  h.setAutopatrol(true)
  w.load(11)
  await settle()
  assert.equal(w.button?.textContent, 'quick-patrol.patrol')
})
