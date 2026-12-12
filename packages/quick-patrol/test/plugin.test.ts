import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { InPageEdit } from '@inpageedit/core'
import plugin from '../src/index.js'

type Params = { action: string; revid: number }
type Button = {
  isConnected: boolean
  disabled: boolean
  textContent: string
  click: () => Promise<void>
}

function fixture(send: (params: Params) => Promise<unknown>) {
  let allowed = true
  let load: ((data: unknown) => void) | undefined
  let dispose: (() => void) | undefined
  let windowId = 0
  const notices: Array<{ type: string; title: string }> = []
  const calls: Array<{ token: string; params: Params }> = []
  const ctx = {
    wiki: { hasRight: (right: string) => right === 'patrol' && allowed },
    api: {
      postWithToken: (token: string, params: Params) => {
        calls.push({ token, params })
        return send(params)
      },
    },
    modal: { notify: (type: string, { title }: { title: string }) => notices.push({ type, title }) },
    $: (key: string, params: { revision?: number }) =>
      key + (params.revision ? ':' + params.revision : ''),
    i18n: { define: () => Promise.resolve() },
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
      addButton: (options: { label: string; method: (this: Button) => Promise<void> }) => {
        const created: Button = {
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
        load?.({ modal, options, compare: { torevid: revid } })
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
  await button.click()
  assert.deepEqual(h.calls, [{ token: 'patrol', params: { action: 'patrol', revid: 11 } }])
  assert.equal(button.disabled, true)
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
  const previous = w.button!
  const first = previous.click()
  await previous.click()
  assert.equal(h.calls.length, 1)
  w.load(12)
  fail?.(new Error('Timed out'))
  await first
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
