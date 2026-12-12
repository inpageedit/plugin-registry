import DOMPurify from 'dompurify'
import type { InPageEdit } from '@inpageedit/core'
import en from './locales/en.json'
import ja from './locales/ja.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import './style.css'

interface NoticeMessage {
  name: string
  missing?: boolean | ''
  content?: string
  '*'?: string
}

interface NoticeEntry {
  controller: AbortController
  unmount?: () => void
}

async function loadNotice(ctx: InPageEdit, title: string, ns: number, signal: AbortSignal) {
  const namespaceKey = `Editnotice-${ns}`
  // wikiPage returns the resolved full title, not the title of the page hosting IPE.
  const localTitle = (ns === 0 ? title : title.slice(title.indexOf(':') + 1)).replace(/_/g, ' ')
  const keys = [namespaceKey, `${namespaceKey}-${localTitle}`]
  const { data } = await ctx.api.get<{ query?: { allmessages?: NoticeMessage[] } }>({
    action: 'query',
    meta: 'allmessages',
    ammessages: keys.join('|'),
    amenableparser: true,
    amtitle: title,
  }, { signal })
  const messages = data.query?.allmessages ?? []
  const text = keys.map((key) => {
    const message = messages.find(({ name }) => name === key)
    if (!message || (message.missing !== undefined && message.missing !== false)) return ''
    return message.content ?? message['*'] ?? ''
  }).filter((value) => value.trim()).join('\n')
  if (!text || signal.aborted) return

  const response = await ctx.api.post<{ parse?: { text?: string | { '*': string } } }>({
    action: 'parse',
    text,
    title,
    prop: 'text',
    preview: true,
    disablelimitreport: true,
    disableeditsection: true,
    disabletoc: true,
  }, { signal })
  const parsed = response.data.parse?.text
  return typeof parsed === 'string' ? parsed : parsed?.['*']
}

export default {
  name: 'edit-notice',
  inject: ['quickEditUI'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define('editNotice', { en, ja, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const active = new Map<Element, NoticeEntry>()

    function remove(slot: Element) {
      const entry = active.get(slot)
      if (!entry) return
      active.delete(slot)
      entry.controller.abort()
      entry.unmount?.()
    }

    ctx.effect(() => () => {
      for (const slot of active.keys()) remove(slot)
    })

    ctx.on('quick-edit-ui/closed', ({ slots }) => remove(slots.notices))
    ctx.on('quick-edit-ui/opened', ({ session, slots }) => {
      const slot = slots.notices
      const { title, ns } = session.wikiPage
      if (active.has(slot) || ns < 0) return
      const entry: NoticeEntry = { controller: new AbortController() }
      active.set(slot, entry)
      const { signal } = entry.controller

      void (async () => {
        const [html] = await Promise.all([loadNotice(ctx, title, ns, signal), ready])
        if (!html || signal.aborted || !slot.isConnected) return
        const fragment = DOMPurify.sanitize(html, {
          RETURN_DOM_FRAGMENT: true,
          USE_PROFILES: { html: true },
          FORBID_TAGS: ['style', 'link', 'form', 'input', 'button', 'select', 'textarea'],
        })
        if (!fragment || (!fragment.textContent?.trim() && !fragment.querySelector('img[src]'))) return

        const details = document.createElement('details')
        details.className = 'ipe-edit-notice'
        const summary = document.createElement('summary')
        summary.textContent = ctx.$('editNotice.show')
        const content = document.createElement('div')
        content.className = 'ipe-edit-notice__content'
        content.append(fragment)
        details.append(summary, content)
        entry.unmount = ctx.mount(slot, details)
      })().catch((error: unknown) => {
        if (!signal.aborted) ctx.logger.warn('Could not load edit notices', error)
      }).finally(() => {
        if (!entry.unmount && active.get(slot) === entry) active.delete(slot)
      })
    })
  },
}
