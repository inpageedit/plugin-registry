import type { InPageEdit } from '@inpageedit/core'
import en from './locales/en.json'
import ja from './locales/ja.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import { createNoticeLoader } from './notices.js'
import './style.css'

const AUTO_HIDE_MS = 6000
// Tabler "alert-circle", the same icon family as IPE's built-in buttons.
const ALERT_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>'

interface NoticeEntry {
  controller: AbortController
  unmount?: () => void
}

export default {
  name: 'edit-notice',
  inject: ['quickEditUI', 'modal'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define('editNotice', { en, ja, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const active = new Map<Element, NoticeEntry>()
    const loadNotice = createNoticeLoader(ctx)

    function noticeButton(content: HTMLElement) {
      const label = ctx.$('editNotice.show')
      const wrap = document.createElement('span')
      wrap.className = 'ipe-edit-notice'
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'ipe-quick-edit__tab-action ipe-edit-notice__button'
      button.setAttribute('aria-label', label)
      button.setAttribute('aria-haspopup', 'dialog')
      button.innerHTML = ALERT_ICON
      // A CSS tooltip, like the toolbox's: shown on hover and focus, and once when the editor opens.
      const tip = document.createElement('span')
      tip.className = 'ipe-edit-notice__tip'
      tip.setAttribute('role', 'status')
      tip.textContent = ctx.$('editNotice.hint')
      wrap.append(button, tip)

      // Notices are wiki content styled for the wiki's own page, not for IPE's theme
      // (dark IPE over a light wiki would hide their text), so paint them like the page.
      const page = pageColors()
      const body = document.createElement('div')
      body.className = 'ipe-edit-notice__body'
      body.style.background = page.background
      body.style.color = page.color
      body.style.colorScheme = page.scheme
      body.append(content)

      let modal: ReturnType<typeof ctx.modal.show> | undefined
      button.addEventListener('click', () => {
        hideTip()
        if (modal && !modal.isDestroyed) return
        modal = ctx.modal.show({ title: ctx.$('editNotice.title'), content: body, sizeClass: 'medium', center: true })
      })

      const timer = setTimeout(hideTip, AUTO_HIDE_MS)
      function hideTip() {
        clearTimeout(timer)
        wrap.classList.remove('is-announced')
        removeEventListener('pointerdown', hideTip, true)
      }
      wrap.classList.add('is-announced')
      addEventListener('pointerdown', hideTip, true)
      // Closing the editor closes its notice too.
      function dispose() {
        hideTip()
        if (modal && !modal.isDestroyed) modal.close()
      }
      return { wrap, dispose }
    }

    function pageColors() {
      let el: Element | null = document.querySelector('#mw-content-text') ?? document.body
      let background = ''
      while (el && !background) {
        const bg = getComputedStyle(el).backgroundColor
        if (bg && bg !== 'transparent' && !/^rgba\(.*,\s*0\)$/.test(bg)) background = bg
        el = el.parentElement
      }
      const source = document.querySelector('#mw-content-text') ?? document.body
      return {
        background: background || 'Canvas',
        color: getComputedStyle(source).color,
        scheme: getComputedStyle(document.documentElement).colorScheme || 'normal',
      }
    }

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

    ctx.on('quick-edit-ui/closed', ({ slots }) => remove(slots.tabActions))
    ctx.on('quick-edit-ui/opened', ({ session, slots }) => {
      const slot = slots.tabActions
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

        const notice = noticeButton(content)
        const unmount = ctx.mount(slots.tabActions, notice.wrap)
        entry.unmount = () => {
          unmount()
          notice.dispose()
        }
      })().catch((error: unknown) => {
        if (!signal.aborted) ctx.logger.warn('Could not load edit notices', error)
      }).finally(() => {
        if (!entry.unmount && active.get(slot) === entry) active.delete(slot)
      })
    })
  },
}
