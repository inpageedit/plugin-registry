import type { InPageEdit, WikiLinkMetadata } from '@inpageedit/core'
import { PopoverShell } from './hover.js'

export interface PopoverAction {
  /** What the action does, for listeners of `popover/action` */
  id: string
  label: string
  /** MediaWiki's own page for it: where the link leads unless a listener takes over */
  href: string
  /** The page it is about; by default the page of the hovered link */
  title?: string
}

/** What a provider puts into a card; each part is optional. */
export interface PopoverSlots {
  /** Below the title and the default links */
  body?: (Node | string)[]
  /** Bottom row */
  actions?: PopoverAction[]
}

export interface PopoverProvider<Query = any> {
  /** Unique; also the `data-provider` of its section */
  id: string
  /** What to show for this link, or null to leave its card alone. Runs on every card: no requests. */
  match(link: WikiLinkMetadata): Query | null
  /**
   * Runs once the card is open; its section shows a spinner until this settles. Nothing returned:
   * nothing added. An error becomes a short message in the card.
   */
  render(query: Query): PopoverSlots | void | Promise<PopoverSlots | void>
}

export interface PopoverService {
  /** Add a section to the cards. Returns its remover; also removed with the caller. */
  register<Query>(provider: PopoverProvider<Query>): () => void
}

declare module '@inpageedit/core' {
  interface InPageEdit {
    popover: PopoverService
  }
  interface Events {
    /**
     * An action was clicked, without modifier keys. Synchronous: return `true` to take over,
     * otherwise the browser follows `href`.
     */
    'popover/action'(payload: {
      id: string
      title: string
      href: string
      event: MouseEvent
    }): boolean | void
  }
}

export default {
  name: 'popover-shell',
  inject: ['wikiTitle', 'i18n'],
  apply(ctx: InPageEdit, options: { delay(): number }) {
    const cards = new PopoverShell(ctx, options.delay)
    ctx.set('popover', {
      ctx,
      register(provider: PopoverProvider) {
        return this.ctx.effect(() => cards.add(provider))
      },
      // Makes Cordis answer `this.ctx` with the caller's context, as its Service class does;
      // plugins cannot import that class
      [Symbol.for('cordis.tracker')]: { associate: 'popover', property: 'ctx' },
    } as PopoverService & { ctx: InPageEdit })
  },
}
