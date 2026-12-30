import type { CustomIPEModal, InPageEdit } from '@inpageedit/core'
import { createHistoryIcon, onPlainClick } from './dom.js'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import { createHistoryWindow } from './window.js'
import './style.scss'

export interface QuickHistoryOpenOptions {
  title: string
}

export interface QuickHistory {
  /** Show the revision history of a page in a window */
  open(options: QuickHistoryOpenOptions): void
}

export interface QuickHistorySlots {
  /** Above the list */
  notices: HTMLElement
  /** Below the list */
  footer: HTMLElement
}

declare module '@inpageedit/core' {
  interface InPageEdit {
    quickHistory: QuickHistory
  }
  interface Events {
    /**
     * The window is shown and its first revisions are loading. The inner structure of `root` is not
     * a stable API: use `slots`.
     */
    'quick-history/opened'(payload: {
      options: QuickHistoryOpenOptions
      modal: CustomIPEModal
      root: HTMLElement
      slots: QuickHistorySlots
    }): void
    /** From the Hover Cards plugin: a link of a card is clicked; `true` takes the click over */
    'hover-cards/action'(payload: {
      id: string
      title: string
      href: string
      event: MouseEvent
    }): boolean | void
  }
}

export default {
  name: 'quick-history',
  // Always-present services only. In-article links, quick diff and quick edit are features the user
  // can switch off at any time: do not add them here.
  inject: ['api', 'getUrl', 'i18n', 'modal'],
  apply(ctx: InPageEdit) {
    const i18n = ctx.i18n.define('quickHistory', { en, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const open = createHistoryWindow(ctx, i18n.$)
    ctx.set('quickHistory', { open })

    ctx.on('hover-cards/action', ({ id, title }) => {
      if (id !== 'history') return
      open({ title })
      return true
    })

    ctx.inject(['inArticleLinks'], (ctx) => {
      const rebuild = ctx.inArticleLinks.register({
        id: 'quickHistory',
        create({ action, title, anchor }) {
          if (action !== 'history' || !title || title.getNamespaceId() < 0) return null
          const page = title.getPrefixedText()
          const link = document.createElement('a')
          link.href = anchor.href
          link.className = 'ipe-page-link ipe-quick-history-link'
          link.title = i18n.$('open', { page })
          link.setAttribute('aria-label', link.title)
          link.append(createHistoryIcon())
          onPlainClick(link, () => {
            open({ title: page })
            return true
          })
          return link
        },
      })
      // `i18n/changed` also fires for other plugins' messages; the labels only follow the language
      let { language } = ctx.i18n
      ctx.on('i18n/changed', () => {
        if (language === ctx.i18n.language) return
        language = ctx.i18n.language
        rebuild()
      })
    })
  },
}
