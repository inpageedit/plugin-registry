import type { CustomIPEModal, InPageEdit } from '@inpageedit/core'
import { diff, links, toolbox } from './entries.js'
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

/** The visible ways in. Each is a plugin of its own, loaded while its switch is on */
const entries = { toolbox, links, diff }
type Entry = keyof typeof entries

export default {
  name: 'quick-history',
  // Always-present services only. In-article links, quick diff and quick edit are features the user
  // can switch off at any time: do not add them here.
  inject: ['api', 'currentPage', 'getUrl', 'i18n', 'modal', 'preferences', 'wikiTitle'],
  apply(ctx: InPageEdit) {
    const { $ } = ctx.i18n.define('quickHistory', { en, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const open = createHistoryWindow(ctx, $)
    ctx.set('quickHistory', { open })

    ctx.on('popover/action', ({ id, title }) => {
      if (id !== 'history') return
      open({ title })
      return true
    })

    const { Schema } = ctx
    const prefs = ctx.preferences.define('quickHistory', {
      schema: Schema.object({
        toolbox: Schema.boolean().default(true),
        links: Schema.boolean().default(true),
        diff: Schema.boolean().default(true),
      }),
      form: {
        category: 'editor',
        // After quick edit, preview and diff
        index: 10,
        title: '.quickHistory',
        description: '.prefs.description',
        fields: [
          { key: 'toolbox', type: 'boolean', label: '.prefs.toolbox' },
          { key: 'links', type: 'boolean', label: '.prefs.links', help: '.prefs.linksHelp' },
          { key: 'diff', type: 'boolean', label: '.prefs.diff' },
        ],
      },
    })
    for (const key of Object.keys(entries) as Entry[]) {
      let loaded: { dispose(): unknown } | undefined
      const toggle = (on: boolean) => {
        loaded?.dispose()
        loaded = on ? ctx.plugin(entries[key], { open, $ }) : undefined
      }
      toggle(prefs.get(key))
      prefs.watch(key, toggle)
    }
  },
}
