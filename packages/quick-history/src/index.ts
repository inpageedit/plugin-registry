import type { CustomIPEModal, InArticleLink, InPageEdit } from '@inpageedit/core'
import { createHistoryIcon, isPlainClick, onPlainClick } from './dom.js'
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
    /** From the Popover plugin: a link of a card is clicked; `true` takes the click over */
    'popover/action'(payload: {
      id: string
      title: string
      href: string
      event: MouseEvent
    }): boolean | void
  }
}

/** On the button added to quick diff windows */
const DIFF_BUTTON = 'ipe-quick-history-diff-button'

export default {
  name: 'quick-history',
  // Always-present services only. In-article links, quick diff and quick edit are features the user
  // can switch off at any time: do not add them here.
  inject: ['api', 'currentPage', 'getUrl', 'i18n', 'modal', 'wikiTitle'],
  apply(ctx: InPageEdit) {
    const i18n = ctx.i18n.define('quickHistory', { en, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const open = createHistoryWindow(ctx, i18n.$)
    ctx.set('quickHistory', { open })

    ctx.on('popover/action', ({ id, title }) => {
      if (id !== 'history') return
      open({ title })
      return true
    })

    ctx.inject(['toolbox'], (ctx) => {
      let remove: (() => void) | undefined
      const refresh = () => {
        remove?.()
        const { currentPage } = ctx
        remove = ctx.toolbox.addButton({
          id: 'quick-history',
          group: 'group1',
          // After quick edit, move and redirect
          index: 3,
          icon: createHistoryIcon,
          tooltip: () => i18n.$('quickHistory'),
          disabled: !currentPage.isEditable,
          onClick: () => open({ title: currentPage.wikiTitle!.getPrefixedText() }),
        })
      }
      refresh()
      ctx.on('current-page/changed', refresh)
    })

    ctx.on('quick-diff-ui/loaded', ({ modal, options, compare }) => {
      const title = compare.totitle
      // Not a comparison of revisions, such as the changes in an edit window
      if (!title || options.fromtext !== undefined || options.totext !== undefined) return
      modal.addButton({
        type: 'link',
        side: 'left',
        className: DIFF_BUTTON,
        label: i18n.$('history'),
        href: ctx.getUrl(title, { action: 'history' }),
        method(event) {
          if (!isPlainClick(event)) return
          event.preventDefault()
          open({ title })
        },
      })
    })
    ctx.effect(() => () => {
      for (const button of document.querySelectorAll(`.${DIFF_BUTTON}`)) button.remove()
    })

    /** Links in Recent changes have a `curid`; IPE then reports the page id instead of the title */
    const titleOf = ({ title, params }: InArticleLink) => {
      if (title) return title
      const name = params.get('title')
      try {
        return name ? ctx.wikiTitle.newTitle(name) : null
      } catch {
        // Titles MediaWiki would refuse
        return null
      }
    }

    ctx.inject(['inArticleLinks'], (ctx) => {
      const rebuild = ctx.inArticleLinks.register({
        id: 'quickHistory',
        create(info) {
          if (info.action !== 'history') return null
          const title = titleOf(info)
          if (!title || title.getNamespaceId() < 0) return null
          const page = title.getPrefixedText()
          const link = document.createElement('a')
          link.href = info.anchor.href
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
