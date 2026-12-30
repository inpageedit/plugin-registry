import type { InPageEdit, WikiLinkMetadata } from '@inpageedit/core'
import { HoverCards } from './hover.js'

export interface HoverCardAction {
  /** What the action does, for listeners of `hover-cards/action` */
  id: string
  label: string
  /** MediaWiki's own page for it: where the link leads unless a listener takes over */
  href: string
  /** The page it is about; by default the page of the hovered link */
  title?: string
}

/** What a provider puts into a card; each part is optional. */
export interface HoverCardSlots {
  /** Below the title and the default links */
  body?: (Node | string)[]
  /** Bottom row */
  actions?: HoverCardAction[]
}

export interface HoverCardProvider<Query = any> {
  /** Unique; also the `data-provider` of its section */
  id: string
  /** What to show for this link, or null to leave its card alone. Runs on every card: no requests. */
  match(link: WikiLinkMetadata): Query | null
  /**
   * Runs once the card is open; its section shows a spinner until this settles. Nothing returned:
   * nothing added. An error becomes a short message in the card.
   */
  render(query: Query): HoverCardSlots | void | Promise<HoverCardSlots | void>
}

export interface HoverCardsService {
  /** Add a section to the cards. Returns its remover; also removed with the caller. */
  register<Query>(provider: HoverCardProvider<Query>): () => void
}

declare module '@inpageedit/core' {
  interface InPageEdit {
    hoverCards: HoverCardsService
  }
  interface Events {
    /**
     * An action was clicked, without modifier keys. Synchronous: return `true` to take over,
     * otherwise the browser follows `href`.
     */
    'hover-cards/action'(payload: {
      id: string
      title: string
      href: string
      event: MouseEvent
    }): boolean | void
  }
}

export default {
  name: 'hover-cards-shell',
  inject: ['wikiTitle', 'i18n'],
  apply(ctx: InPageEdit, options: { delay(): number }) {
    const cards = new HoverCards(ctx, options.delay)
    ctx.set('hoverCards', {
      ctx,
      register(provider: HoverCardProvider) {
        return this.ctx.effect(() => cards.add(provider))
      },
      // Makes Cordis answer `this.ctx` with the caller's context, as its Service class does;
      // plugins cannot import that class
      [Symbol.for('cordis.tracker')]: { associate: 'hoverCards', property: 'ctx' },
    } as HoverCardsService & { ctx: InPageEdit })
  },
}
