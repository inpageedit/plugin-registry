import type { InArticleLink, InPageEdit } from '@inpageedit/core'
import { createHistoryIcon, isPlainClick, onPlainClick } from './dom.js'
import type { QuickHistory } from './index.js'
import type { Translate } from './window.js'

interface Options {
  open: QuickHistory['open']
  $: Translate
}

/** Toolbox button for the page being viewed */
export const toolbox = {
  name: 'quick-history-toolbox',
  inject: ['toolbox', 'currentPage'],
  apply(ctx: InPageEdit, { open, $ }: Options) {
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
        tooltip: () => $('quickHistory'),
        disabled: !currentPage.isEditable,
        onClick: () => open({ title: currentPage.wikiTitle!.getPrefixedText() }),
      })
    }
    refresh()
    ctx.on('current-page/changed', refresh)
  },
}

/** Button after the "history" links of the page content */
export const links = {
  name: 'quick-history-links',
  inject: ['inArticleLinks', 'wikiTitle', 'i18n'],
  apply(ctx: InPageEdit, { open, $ }: Options) {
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
        link.title = $('open', { page })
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
  },
}

const DIFF_BUTTON = 'ipe-quick-history-diff-button'

/** Button in the quick diff window */
export const diff = {
  name: 'quick-history-diff',
  inject: ['getUrl'],
  apply(ctx: InPageEdit, { open, $ }: Options) {
    ctx.on('quick-diff-ui/loaded', ({ modal, options, compare }) => {
      const title = compare.totitle
      // Not a comparison of revisions, such as the changes in an edit window
      if (!title || options.fromtext !== undefined || options.totext !== undefined) return
      modal.addButton({
        type: 'link',
        side: 'left',
        className: DIFF_BUTTON,
        label: $('history'),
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
  },
}
