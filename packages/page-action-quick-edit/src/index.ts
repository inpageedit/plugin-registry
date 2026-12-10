import type { InPageEdit, IWikiTitle } from '@inpageedit/core'

const namespace = 'pageActionQuickEdit'
type Page = InPageEdit['currentPage']
type EditOptions = NonNullable<Parameters<InPageEdit['quickEditUI']['open']>[0]>

const messages = {
  en: { title: 'Page Action Quick Edit', quickEdit: 'Quick edit', editLead: 'Edit lead', showLead: 'Show Edit lead on the latest revision' },
  'zh-hans': { title: '页面操作：快速编辑', quickEdit: '快速编辑', editLead: '编辑序言', showLead: '在最新版本显示「编辑序言」' },
  'zh-hant': { title: '頁面操作：快速編輯', quickEdit: '快速編輯', editLead: '編輯序言', showLead: '在最新版本顯示「編輯序言」' },
}

const revisionParams = ['oldid', 'diff', 'diffonly', 'direction', 'veaction']
const isRevision = (id: unknown): id is number => typeof id === 'number' && Number.isSafeInteger(id) && id > 0

function titleFromConfig(ctx: InPageEdit, key: string): IWikiTitle | undefined {
  const text = ctx.currentPage.pageContext[key]
  if (typeof text !== 'string' || !text) return
  try {
    return ctx.wikiTitle.newTitle(text)
  } catch {
    return
  }
}

function nativeEditTitle(ctx: InPageEdit, anchor: HTMLAnchorElement): IWikiTitle | undefined {
  const link = ctx.wikiTitle.parseWikiLink(anchor.href)
  if (!link || link.params.has('section')) return
  if (link.title?.isSpecial('edit')) return ctx.wikiTitle.resolveSpecialPageTarget(link.title)?.title
  if (!['edit', 'create'].includes(link.action) && link.params.get('veaction') !== 'edit') return
  if (link.title) return link.title
  // The parser prefers a revision ID to a title on old-revision edit links.
  if (link.revId && !link.pageId && !link.params.has('curid')) {
    const url = new URL(link.url)
    url.searchParams.delete('oldid')
    return ctx.wikiTitle.parseWikiLink(url)?.title
  }
}

function renderedTitleMatches(ctx: InPageEdit): boolean {
  const rendered = titleFromConfig(ctx, 'wgPageName')
  return !!rendered && !!ctx.currentPage.wikiTitle?.equals(rendered)
}

function isDiff(page: Page, initialUrl: string): boolean {
  return ['diff', 'diffonly', 'direction'].some((key) => page.params.has(key)) ||
    (page.url.href === initialUrl && isRevision(page.pageContext.wgDiffNewId))
}

function editTarget(ctx: InPageEdit, native: IWikiTitle, initialUrl: string): EditOptions | undefined {
  const page = ctx.currentPage
  if (native.getNamespaceId() < 0 || !page.wikiTitle) return
  if (!native.equals(page.wikiTitle)) {
    const relevant = titleFromConfig(ctx, 'wgRelevantPageName')
    // The startup snapshot may not describe the new page after client-side navigation.
    if (page.url.href !== initialUrl || !renderedTitleMatches(ctx) || !relevant?.equals(native) ||
        page.pageContext.wgRelevantPageIsProbablyEditable === false) return
    return { title: native.getPrefixedText() }
  }
  // Registry currently also supports the first 1.0 alpha, whose open() predates diff handling.
  // On that alpha never silently open the comparison base or latest in an unresolved diff.
  if (isDiff(page, initialUrl) && !('resolveEditRevision' in page)) {
    const raw = page.params.get('diff')
    const revision = page.url.href === initialUrl && isRevision(page.pageContext.wgDiffNewId)
      ? page.pageContext.wgDiffNewId
      : raw && /^\d+$/.test(raw) ? Number(raw) : undefined
    if (!isRevision(revision)) return
    return { title: native.getPrefixedText(), revision }
  }
  return {}
}

function canEditLead(ctx: InPageEdit, options: EditOptions, initialUrl: string): boolean {
  const page = ctx.currentPage
  const config = page.pageContext
  return !options.title && !options.revision && renderedTitleMatches(ctx) &&
    page.action === 'view' && config.wgIsArticle && config.wgPageContentModel === 'wikitext' &&
    isRevision(config.wgRevisionId) && config.wgRevisionId === config.wgCurRevisionId &&
    !isDiff(page, initialUrl) && !revisionParams.some((key) => page.params.has(key))
}

function candidates() {
  // Skin portlets (including Vector's overflow menu), Minerva, and MoeSkin.
  return document.querySelectorAll<HTMLAnchorElement>(
    '#ca-edit[href], #ca-edit a[href], #ca-edit-source[href], #ca-edit-source a[href], ' +
    '#ca-create[href], #ca-create a[href], #ca-moeskin-edit[href]'
  )
}

export default {
  name: 'page-action-quick-edit',
  inject: ['currentPage', 'wikiTitle', 'quickEditUI', 'preferences', 'i18n'],
  apply(ctx: InPageEdit) {
    let active = true
    let scheduled = 0
    let previousAnchor: HTMLAnchorElement | undefined
    let previousKey = ''
    let buttons: HTMLElement[] = []
    const initialUrl = ctx.currentPage.url.href
    const msg = (key: keyof typeof messages.en) => ctx.$(`${namespace}.${key}`)
    const prefs = ctx.preferences.define(namespace, {
      schema: ctx.Schema.object({ editLead: ctx.Schema.boolean().default(false) }),
      form: {
        category: 'editor',
        title: '.title',
        fields: [{ key: 'editLead', type: 'boolean', label: '.showLead' }],
      },
    })

    const clear = () => {
      for (const button of buttons) button.remove()
      buttons = []
      previousAnchor = undefined
      previousKey = ''
    }

    const render = () => {
      if (!active) return
      let anchor: HTMLAnchorElement | undefined
      let native: IWikiTitle | undefined
      let options: EditOptions | undefined
      for (const candidate of candidates()) {
        if (candidate.closest('[hidden], .oo-ui-element-hidden')) continue
        const title = nativeEditTitle(ctx, candidate)
        if (!title) continue
        const resolved = editTarget(ctx, title, initialUrl)
        if (!resolved) continue
        anchor = candidate
        native = title
        options = resolved
        break
      }
      if (!anchor || !native || !options) return clear()
      const lead = prefs.get('editLead') && canEditLead(ctx, options, initialUrl)
      const label = msg('quickEdit')
      const leadLabel = msg('editLead')
      const key = JSON.stringify([anchor.href, options, lead, label, leadLabel])
      if (previousAnchor === anchor && previousKey === key && buttons.every((item) => item.isConnected)) return
      clear()

      const nativeItem = anchor.closest('li') ?? anchor
      const newLink = (text: string, href: string, section?: 0) => {
        const link = document.createElement('a')
        link.href = href
        link.textContent = text
        link.className = 'ipe-page-action-quick-edit'
        if (anchor.classList.contains('page-tool-link')) link.classList.add('page-tool-link')
        if (anchor.classList.contains('cdx-button')) {
          link.classList.add('cdx-button', 'cdx-button--fake-button')
        }
        link.addEventListener('click', (event) => {
          if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          const current = nativeEditTitle(ctx, anchor)
          const target = current && editTarget(ctx, current, initialUrl)
          event.preventDefault()
          if (!target || (section === 0 && !canEditLead(ctx, target, initialUrl))) return
          void ctx.quickEditUI.open(section === 0 ? { section } : target)
        })
        if (nativeItem === anchor) return link
        const item = document.createElement('li')
        if (document.body.classList.contains('skin-vector-2022')) item.classList.add('vector-tab-noicon')
        for (const name of ['mw-list-item', 'vector-tab-noicon', 'toggle-list-item']) {
          if (nativeItem.classList.contains(name)) item.classList.add(name)
        }
        item.append(link)
        return item
      }

      buttons.push(newLink(label, anchor.href))
      if (lead) buttons.push(newLink(leadLabel, native.getURL({ action: 'edit', section: '0' }).href, 0))
      nativeItem.after(...buttons)
      previousAnchor = anchor
      previousKey = key
    }

    const schedule = () => {
      if (!active || scheduled) return
      scheduled = requestAnimationFrame(() => {
        scheduled = 0
        render()
      })
    }

    ctx.effect(() => {
      const content = typeof mw === 'undefined' ? undefined : mw.hook('wikipage.content')
      const tools = typeof mw === 'undefined' ? undefined : mw.hook('moeskin.pagetools')
      content?.add(schedule)
      tools?.add(schedule)
      return () => {
        active = false
        if (scheduled) cancelAnimationFrame(scheduled)
        content?.remove(schedule)
        tools?.remove(schedule)
        clear()
      }
    })
    ctx.on('current-page/changed', () => {
      render()
      schedule()
    })
    ctx.on('preferences/changed', ({ namespace: changed }) => {
      if (changed === namespace) render()
    })
    void ctx.i18n.define(namespace, messages).then(schedule)
    schedule()
  },
}
