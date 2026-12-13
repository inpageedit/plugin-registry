import './style.css'
import type { InPageEdit, IWikiTitle } from '@inpageedit/core'
import { editAnchors, editPlacement, mountActions, type MoeSkinPageTools } from './skin'
import en from './locales/en.json'
import ja from './locales/ja.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'

const namespace = 'pageActionQuickEdit'
type Page = InPageEdit['currentPage']
type EditOptions = NonNullable<Parameters<InPageEdit['quickEditUI']['open']>[0]>

const messages = { en, ja, 'zh-hans': zhHans, 'zh-hant': zhHant }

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
  if (!['edit', 'create'].includes(link.action) &&
      !['edit', 'editsource'].includes(link.params.get('veaction') ?? '')) return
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

// A fragment jump does not invalidate the facts MediaWiki rendered with the page.
function documentUrl(url: URL): string {
  return url.href.split('#', 1)[0]
}

function isDiff(page: Page, initialUrl: string): boolean {
  return ['diff', 'diffonly', 'direction'].some((key) => page.params.has(key)) ||
    (documentUrl(page.url) === initialUrl && isRevision(page.pageContext.wgDiffNewId))
}

function editTarget(ctx: InPageEdit, native: IWikiTitle, initialUrl: string): EditOptions | undefined {
  const page = ctx.currentPage
  if (native.getNamespaceId() < 0 || !page.wikiTitle) return
  if (!native.equals(page.wikiTitle)) {
    const relevant = titleFromConfig(ctx, 'wgRelevantPageName')
    // The startup snapshot may not describe the new page after client-side navigation.
    if (documentUrl(page.url) !== initialUrl || !renderedTitleMatches(ctx) || !relevant?.equals(native) ||
        page.pageContext.wgRelevantPageIsProbablyEditable === false) return
    return { title: native.getPrefixedText() }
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

export default {
  name: 'page-action-quick-edit',
  inject: ['currentPage', 'wikiTitle', 'quickEditUI', 'preferences', 'i18n'],
  apply(ctx: InPageEdit) {
    let active = true
    let scheduled = 0
    let previousAnchor: HTMLAnchorElement | undefined
    let previousKey = ''
    let previousPlacement: Element | undefined
    let buttons: HTMLElement[] = []
    let moeSkinTools: MoeSkinPageTools | undefined
    const initialUrl = documentUrl(ctx.currentPage.url)
    const msg = (key: keyof typeof messages.en) => ctx.$(`${namespace}.${key}`)
    const prefs = ctx.preferences.define(namespace, {
      schema: ctx.Schema.object({
        editLead: ctx.Schema.boolean().default(false),
        leadOnly: ctx.Schema.boolean().default(false),
      }),
      form: {
        category: 'editor',
        title: '.title',
        fields: [
          { key: 'editLead', type: 'boolean', label: '.showLead' },
          {
            key: 'leadOnly',
            type: 'boolean',
            label: '.showOnlyLead',
            disabledWhen: { editLead: false },
          },
        ],
      },
    })

    const clear = () => {
      for (const button of buttons) button.remove()
      buttons = []
      previousAnchor = undefined
      previousKey = ''
      previousPlacement = undefined
    }

    const render = () => {
      if (!active) return
      let anchor: HTMLAnchorElement | undefined
      let native: IWikiTitle | undefined
      let options: EditOptions | undefined
      for (const candidate of editAnchors()) {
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
      const leadEnabled = prefs.get('editLead')
      const quick = !(leadEnabled && prefs.get('leadOnly'))
      const lead = leadEnabled && canEditLead(ctx, options, initialUrl)
      if (!quick && !lead) return clear()
      const label = msg('quickEdit')
      const leadLabel = msg('editLead')
      const placement = editPlacement(anchor)
      const destination = placement.overflow ?? placement.reference
      const nativeTools = placement.nativeItem.classList.contains('page-tool-link') ? moeSkinTools : undefined
      const key = JSON.stringify([anchor.href, options, quick, lead, label, leadLabel, !!nativeTools])
      if (previousAnchor === anchor && previousPlacement === destination && previousKey === key &&
          buttons.every((item) => item.isConnected && item.parentElement ===
            (placement.overflow ?? placement.reference.parentElement))) return
      clear()

      const newLink = (text: string, href: string, section?: 0) => {
        const link = document.createElement('a')
        link.href = href
        link.textContent = text
        link.className = 'ipe-page-action-quick-edit'
        if (section === 0) link.classList.add('ipe-page-action-edit-lead')
        if (anchor.classList.contains('cdx-button')) {
          link.classList.add('cdx-button', 'cdx-button--fake-button')
        }
        link.onclick = (event) => {
          if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          const current = nativeEditTitle(ctx, anchor)
          const target = current && editTarget(ctx, current, initialUrl)
          event.preventDefault()
          if (!target || (section === 0 && !canEditLead(ctx, target, initialUrl))) return
          void ctx.quickEditUI.open(section === 0 ? { section } : target)
        }
        return link
      }

      const links = []
      if (quick) links.push(newLink(label, anchor.href))
      if (lead) links.push(newLink(leadLabel, native.getURL({ action: 'edit', section: '0' }).href, 0))
      buttons = mountActions(placement, links, nativeTools)
      previousAnchor = anchor
      previousPlacement = destination
      previousKey = key
    }

    const schedule = () => {
      if (!active || scheduled) return
      scheduled = requestAnimationFrame(() => {
        scheduled = 0
        render()
      })
    }

    const onPageTools = (tools?: MoeSkinPageTools) => {
      moeSkinTools = typeof tools?.addPageToolsButton === 'function' ? tools : undefined
      schedule()
    }

    ctx.effect(() => {
      const content = typeof mw === 'undefined' ? undefined : mw.hook('wikipage.content')
      const tools = typeof mw === 'undefined' ? undefined : mw.hook('moeskin.pagetools')
      content?.add(schedule)
      tools?.add(onPageTools)
      const breakpoints = ['(max-width: 719.98px)', '(max-width: 550px)']
        .map((query) => window.matchMedia(query))
      for (const breakpoint of breakpoints) breakpoint.addEventListener('change', schedule)
      // current-page/changed is for title changes; this also covers edits to
      // oldid/diff on the same title without installing a second history patch.
      window.addEventListener('inpageedit:historychange', schedule)
      window.addEventListener('popstate', schedule)
      // Some skins add their responsive edit entry after the initial draw.
      const portlet = typeof mw === 'undefined' ? undefined : mw.hook('util.addPortletLink')
      portlet?.add(schedule)
      return () => {
        active = false
        if (scheduled) cancelAnimationFrame(scheduled)
        content?.remove(schedule)
        tools?.remove(onPageTools)
        portlet?.remove(schedule)
        for (const breakpoint of breakpoints) breakpoint.removeEventListener('change', schedule)
        window.removeEventListener('inpageedit:historychange', schedule)
        window.removeEventListener('popstate', schedule)
        clear()
      }
    })
    ctx.on('current-page/changed', schedule)
    ctx.on('preferences/changed', ({ namespace: changed }) => {
      if (changed === namespace) render()
    })
    void ctx.i18n.define(namespace, messages).then(schedule)
    schedule()
  },
}
