import type { InPageEdit, QuickEditView } from '@inpageedit/core'
import en from './locales/en.json'
import ja from './locales/ja.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'

const namespace = 'revisionUsage'
type Usage = { templates: string[]; images: string[] }
type State = { status: 'loading' | 'failed' } | { status: 'done'; usage: Usage }

function oldRevision(view: QuickEditView): number | undefined {
  const revision = view.session.revision
  if (!view.session.page.isNew && revision?.isOld &&
      Number.isSafeInteger(revision.id) && revision.id > 0) return revision.id
}

async function loadUsage(ctx: InPageEdit, oldid: number, signal: AbortSignal): Promise<Usage> {
  const { data } = await ctx.api.get<{
    parse?: { templates?: { title: string }[]; images?: string[] }
  }>({ action: 'parse', oldid, prop: 'templates|images', formatversion: 2 }, { signal })
  const parsed = data.parse
  if (!Array.isArray(parsed?.templates) || !Array.isArray(parsed.images)) {
    throw new Error('Missing revision usage in parse response')
  }
  return {
    templates: [...new Set(parsed.templates.map(({ title }) => title))],
    images: [...new Set(parsed.images)].map((filename) => `File:${filename}`),
  }
}

function renderUsage(ctx: InPageEdit, container: HTMLElement, id: number): () => void {
  const doc = container.ownerDocument
  const lifetime = new AbortController()
  const t = (key: keyof typeof en, params?: Record<string, unknown>) => ctx.$(`${namespace}.${key}`, params)
  let state: State = { status: 'loading' }

  function render() {
    if (lifetime.signal.aborted) return
    const intro = doc.createElement('p')
    intro.textContent = t('revision', { id })
    container.replaceChildren(intro)
    if (state.status !== 'done') {
      const status = doc.createElement('p')
      status.setAttribute('role', state.status === 'failed' ? 'alert' : 'status')
      status.textContent = t(state.status)
      container.append(status)
      if (state.status === 'failed') {
        const button = doc.createElement('button')
        button.type = 'button'
        button.textContent = t('retry')
        button.addEventListener('click', () => void load(), { once: true })
        container.append(button)
      }
      return
    }
    for (const kind of ['templates', 'images'] as const) {
      const heading = doc.createElement('h3')
      heading.textContent = t(kind)
      container.append(heading)
      const titles = state.usage[kind]
      if (!titles.length) {
        const empty = doc.createElement('p')
        empty.textContent = t('empty')
        container.append(empty)
        continue
      }
      const list = doc.createElement('ul')
      for (const title of titles) {
        const item = doc.createElement('li')
        const link = doc.createElement('a')
        link.href = ctx.wiki.getUrl(title)
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        link.textContent = title
        item.append(link)
        list.append(item)
      }
      container.append(list)
    }
  }

  async function load() {
    state = { status: 'loading' }
    render()
    try {
      state = { status: 'done', usage: await loadUsage(ctx, id, lifetime.signal) }
    } catch {
      state = { status: 'failed' }
    }
    render()
  }

  const off = ctx.on('i18n/changed', render)
  void load()
  return () => {
    lifetime.abort()
    off()
  }
}

export default {
  name: 'revision-usage',
  inject: ['quickEditUI', 'i18n', 'api', 'wiki'],
  apply(ctx: InPageEdit) {
    void ctx.i18n.define(namespace, { en, ja, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const refreshers = new WeakMap<QuickEditView, () => void>()
    ctx.on('quick-edit-ui/opened', (view) => {
      let revision: number | undefined
      let remove: (() => void) | undefined
      const dispose = ctx.effect(() => {
        function refresh() {
          const id = oldRevision(view)
          if (id === revision) return
          remove?.()
          remove = undefined
          revision = id
          if (id === undefined) return
          remove = view.addTab({
            name: 'revision-usage',
            label: () => ctx.$(`${namespace}.tab`),
            index: 35,
            render: (container) => renderUsage(ctx, container, id),
          })
        }
        refreshers.set(view, refresh)
        refresh()
        return () => {
          refreshers.delete(view)
          remove?.()
        }
      })
      view.modal.on(view.modal.Event.Destroy, () => void dispose())
    })
    ctx.on('quick-edit-ui/conflict', (view) => refreshers.get(view)?.())
  },
}
