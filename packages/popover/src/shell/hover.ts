import type { InPageEdit, WikiLinkMetadata } from '@inpageedit/core'
import { h } from '../dom.js'
import { translator } from '../locales/index.js'
import type { PopoverAction, PopoverProvider } from './index.js'

interface Target {
  anchor: HTMLAnchorElement
  link: WikiLinkMetadata
  /** Pointer position, to pick the line of a wrapped link; none for keyboard focus */
  point?: { x: number; y: number }
}
interface Card {
  target: Target
  el: HTMLElement
  providers: Set<PopoverProvider>
  remove: () => void
}

const CONTENT = '#mw-content-text'
/** Time to move from the link onto the card */
const CLOSE_DELAY = 250
const GAP = 6
const MARGIN = 8
/** Room a filled card usually needs; the side is chosen before the content is there */
const EXPECTED_HEIGHT = 360

/** The card: when it opens and closes, where it sits, its title, default links and slots. */
export class PopoverShell {
  private readonly providers: PopoverProvider[] = []
  /** The link the pointer or focus is on, and the `title` attribute taken off it */
  private target?: Target
  private title: string | null = null
  private card?: Card
  private openTimer?: ReturnType<typeof setTimeout>
  private closeTimer?: ReturnType<typeof setTimeout>
  private readonly t

  constructor(
    private readonly ctx: InPageEdit,
    private readonly delay: () => number,
  ) {
    this.t = translator(ctx, 'card')
    ctx.effect(() => {
      const events = new AbortController()
      const on = <K extends keyof DocumentEventMap>(
        type: K,
        listener: (event: DocumentEventMap[K]) => void,
      ) =>
        // Capture: before anything the page does with the same event
        document.addEventListener(type, listener, { capture: true, signal: events.signal })
      on('pointerover', (event) => {
        // Touch has no hover
        if (event.pointerType !== 'touch') this.enter(event.target, event)
      })
      on('pointerout', (event) => {
        // Out of the window
        if (event.pointerType !== 'touch' && !event.relatedTarget) this.leave()
      })
      on('focusin', (event) => {
        const el = event.target
        if (el instanceof Element && el.matches(':focus-visible')) this.enter(el)
      })
      on('focusout', (event) => {
        if (this.target && !this.target.point && event.target === this.target.anchor) this.leave()
      })
      on('click', (event) => {
        if (!this.card?.el.contains(event.target as Node)) this.dismiss()
      })
      on('keydown', (event) => {
        if (event.key === 'Escape') this.dismiss()
      })
      on('scroll', (event) => {
        if (event.target === document) this.close()
      })
      return () => {
        events.abort()
        this.dismiss()
      }
    })
    ctx.on('current-page/changed', () => this.dismiss())
  }

  add(provider: PopoverProvider): () => void {
    if (this.providers.some(({ id }) => id === provider.id))
      throw new Error(`Popover provider "${provider.id}" is already registered`)
    this.providers.push(provider)
    return () => {
      this.providers.splice(this.providers.indexOf(provider), 1)
      if (this.card?.providers.has(provider)) this.dismiss()
    }
  }

  /** Close the card and forget the link under the pointer */
  private dismiss() {
    this.release()
    this.close()
  }

  private enter(node: EventTarget | null, point?: { x: number; y: number }) {
    if (!(node instanceof Element)) return
    if (this.card?.el.contains(node)) {
      this.keepOpen()
      if (this.target !== this.card.target) this.release()
      return
    }
    const anchor = node.closest<HTMLAnchorElement>('a[href]')
    if (anchor && anchor === this.target?.anchor) return
    this.leave()
    if (!anchor?.closest(CONTENT)) return
    const link = this.parse(anchor)
    if (!link) return

    const target: Target = { anchor, link, point: point && { x: point.x, y: point.y } }
    this.target = target
    // Keeps the browser's own tooltip from covering the card
    this.title = anchor.getAttribute('title')
    anchor.removeAttribute('title')
    if (this.card?.target.anchor === anchor) this.keepOpen()
    else this.openTimer = setTimeout(() => this.open(target), this.delay())
  }

  private leave() {
    this.release()
    // One timer from the moment of leaving: moving on over the page must not extend it
    if (this.card) this.closeTimer ??= setTimeout(() => this.close(), CLOSE_DELAY)
  }

  private keepOpen() {
    clearTimeout(this.closeTimer)
    this.closeTimer = undefined
  }

  private close() {
    this.keepOpen()
    this.card?.remove()
    this.card = undefined
  }

  private release() {
    clearTimeout(this.openTimer)
    if (this.title !== null) this.target?.anchor.setAttribute('title', this.title)
    this.title = null
    this.target = undefined
  }

  /** A link to somewhere else on this wiki, or null */
  private parse(anchor: HTMLAnchorElement): WikiLinkMetadata | null {
    // The reader already sees an embedded image; captions and other text links are fine
    if (anchor.querySelector('img, video, audio') && !anchor.textContent?.trim()) return null
    if (!this.ctx.wikiTitle.validateHrefAttr(anchor.getAttribute('href'))) return null
    // A section of the page being read
    if (anchor.hash && anchor.pathname + anchor.search === location.pathname + location.search)
      return null
    try {
      const link = this.ctx.wikiTitle.parseWikiLink(anchor.href)
      if (!link) return null
      // Links that do something, such as "edit" and "history", have nothing to preview. A red link
      // is one to a page, although it says `action=edit`
      const isAction = link.action !== 'view' || link.params.has('veaction')
      return isAction && !link.params.has('redlink') ? null : link
    } catch {
      // Titles MediaWiki would refuse
      return null
    }
  }

  private open(target: Target) {
    const { anchor, link } = target
    this.close()
    if (!anchor.isConnected) return
    const title =
      link.title?.getPrefixedText() ||
      // Links to a revision are parsed without their title
      link.params.get('title')?.replaceAll('_', ' ') ||
      anchor.textContent?.trim() ||
      anchor.href
    const actions = h('div', { className: 'ipe-popover__actions' })
    const el = h(
      'div',
      { className: 'ipe-ui ipe-popover' },
      h('div', { className: 'ipe-popover__title' }, title),
      h(
        'div',
        { className: 'ipe-popover__links' },
        h('a', { href: anchor.href, textContent: this.t('open') }),
        h('a', {
          href: anchor.href,
          textContent: this.t('openInNewTab'),
          target: '_blank',
          rel: 'noopener',
        }),
      ),
    )
    el.setAttribute('role', 'group')
    el.setAttribute('aria-label', title)
    const providers = new Set<PopoverProvider>()
    for (const provider of this.providers) {
      const query = provider.match(link)
      if (query === null) continue
      providers.add(provider)
      const body = h('div', { className: 'ipe-popover__body' })
      body.dataset.provider = provider.id
      const group = h('div', { className: 'ipe-popover__action-group' })
      el.append(body)
      actions.append(group)
      // Filled even when the card closes meanwhile: nobody sees it, and the data may be cached
      void this.fill(provider, query, body, group, title)
    }
    el.append(actions)
    this.card = { target, el, providers, remove: this.ctx.mount(document.body, el) }
    this.place(el, target)
  }

  private async fill(
    provider: PopoverProvider,
    query: unknown,
    body: HTMLElement,
    actions: HTMLElement,
    title: string,
  ) {
    body.ariaBusy = 'true'
    try {
      const slots = await provider.render(query)
      body.append(...(slots?.body ?? []))
      actions.append(...(slots?.actions ?? []).map((action) => this.action(action, title)))
    } catch (error) {
      this.ctx.logger('popover').debug(`"${provider.id}" failed`, query, error)
      body.append(h('p', { className: 'ipe-popover__failed' }, this.t('failed')))
    }
    body.ariaBusy = null
  }

  private action({ id, label, href, title }: PopoverAction, linkTitle: string) {
    const el = h('a', { href, textContent: label })
    el.dataset.action = id
    el.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const payload = { id, title: title ?? linkTitle, href, event }
      if (this.ctx.bail('popover/action', payload) !== true) return
      event.preventDefault()
      this.dismiss()
    })
    return el
  }

  /**
   * Below the link when a filled card fits there, else on the side with more room. Pinned on the
   * link's side with a fixed width, so content that arrives later grows the card away from the link
   * and never moves it from under the pointer.
   */
  private place(el: HTMLElement, { anchor, point }: Target) {
    const lines = [...anchor.getClientRects()]
    const line =
      lines.find((r) => point && point.y >= r.top - 1 && point.y <= r.bottom + 1) ??
      lines[0] ??
      anchor.getBoundingClientRect()
    const { clientWidth: width, clientHeight: height } = document.documentElement
    const below = height - line.bottom - GAP - MARGIN
    const above = line.top - GAP - MARGIN
    const flip = below < EXPECTED_HEIGHT && above > below
    el.style.maxHeight = `${Math.max(flip ? above : below, 80)}px`
    if (flip) el.style.bottom = `${height - line.top + GAP}px`
    else el.style.top = `${line.bottom + GAP}px`
    const left = (point?.x ?? line.left) - 20
    el.style.left = `${Math.max(MARGIN, Math.min(left, width - el.offsetWidth - MARGIN))}px`
  }
}
