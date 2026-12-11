import assert from 'node:assert/strict'
import { test } from 'node:test'
import plugin from '../dist/index.mjs'

class Element extends EventTarget {
  ownerDocument = { createElement: (tag) => new Element(tag) }
  children = []
  constructor(tag) {
    super()
    this.tagName = tag
  }
  append(...nodes) { this.children.push(...nodes) }
  replaceChildren(...nodes) { this.children = nodes }
  setAttribute() {}
  find(tag) { return this.children.flatMap((child) => [ ...(child.tagName === tag ? [child] : []), ...child.find(tag) ]) }
}

function setup(get, revision = { id: 10, isOld: true }) {
  const events = new Map()
  const tabs = new Map()
  let destroy
  let cleanup
  const ctx = {
    api: { get },
    wiki: { getUrl: (title) => 'https://wiki.example/wiki/' + encodeURIComponent(title) },
    i18n: { define: () => Promise.resolve() },
    $: (key, params) => params ? `${key}:${params.id}` : key,
    on(event, listener) {
      const listeners = events.get(event) ?? new Set()
      events.set(event, listeners)
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    effect: (effect) => effect(),
  }
  const view = {
    session: { page: { isNew: false }, revision },
    modal: { Event: { Destroy: 'destroy' }, on: (_event, callback) => { destroy = callback } },
    addTab(tab) {
      tabs.set(tab.name, tab)
      return () => { cleanup?.(); tabs.delete(tab.name) }
    },
  }
  const emit = (event) => events.get(event)?.forEach((listener) => listener(view))
  plugin.apply(ctx)
  emit('quick-edit-ui/opened')
  return { view, tabs, emit, destroy, show() {
    const container = new Element('panel')
    cleanup = tabs.get('revision-usage').render(container)
    return container
  } }
}

const flush = () => new Promise(setImmediate)
const usage = {
  data: { parse: { templates: [{ title: 'Template:A' }], images: ['Example.png', 'Example.png'] } },
}

test('uses one lazy parse for both lists; never parses the current revision', async () => {
  const calls = []
  const api = async (params) => { calls.push(params); return usage }
  assert.equal(setup(api, { id: 10, isOld: false }).tabs.size, 0)
  const old = setup(api)
  assert.equal(old.tabs.size, 1)
  assert.equal(calls.length, 0)
  const panel = old.show()
  await flush()
  assert.deepEqual(calls, [{ action: 'parse', oldid: 10, prop: 'templates|images', formatversion: 2 }])
  assert.deepEqual(panel.find('a').map((link) => link.textContent), ['Template:A', 'File:Example.png'])
  old.emit('i18n/changed')
  assert.equal(calls.length, 1)
  old.destroy()
})

test('allows retry after a failed parse and aborts an obsolete panel on conflict', async () => {
  const calls = []
  const old = setup(async (_params, { signal }) => {
    calls.push(signal)
    if (calls.length === 1) throw new Error('temporary')
    return usage
  })
  const panel = old.show()
  await flush()
  panel.find('button')[0].dispatchEvent(new Event('click'))
  await flush()
  assert.equal(calls.length, 2)
  assert.equal(panel.find('a').length, 2)
  old.view.session.revision = { id: 11, isOld: false }
  old.emit('quick-edit-ui/conflict')
  assert.equal(old.tabs.size, 0)
  assert.equal(calls[1].aborted, true)
})
