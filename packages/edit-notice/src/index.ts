import type { InPageEdit } from '@inpageedit/core'
import en from './locales/en.json'
import ja from './locales/ja.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import { createNoticeLoader } from './notices.js'
import './style.css'

interface NoticeEntry {
  controller: AbortController
  unmount?: () => void
}

export default {
  name: 'edit-notice',
  inject: ['quickEditUI'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define('editNotice', { en, ja, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const active = new Map<Element, NoticeEntry>()
    const loadNotice = createNoticeLoader(ctx)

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
        const target = {
          title, ns,
          oldid: session.revision?.isOld ? session.revision.id : undefined,
          section: session.target.section,
        }
        const [html] = await Promise.all([loadNotice(target, signal), ready])
        if (!html || signal.aborted || !slot.isConnected) return
        // Keep the renderer (including the sanitizer) off the path for empty notices.
        const { renderNotice } = await import('./render.js')
        if (signal.aborted || !slot.isConnected) return
        const content = renderNotice(html, session.id)
        if (!content) return

        const details = document.createElement('details')
        details.className = 'ipe-edit-notice'
        const summary = document.createElement('summary')
        summary.textContent = ctx.$('editNotice.show')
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
