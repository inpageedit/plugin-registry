import type { InPageEdit } from '@inpageedit/core'
import { quickDiffBridge, quickEditBridge, quickUsageBridge } from './bridges.js'
import diff from './extensions/diff.js'
import file from './extensions/file.js'
import page from './extensions/page.js'
import user from './extensions/user.js'
import { locales, NS } from './locales/index.js'
import shell from './shell/index.js'
import './style.scss'

/** Each is a plugin of its own, loaded while its switch is on */
const extensions = { page, user, file, diff }
type Extension = keyof typeof extensions

export default {
  name: 'popover',
  inject: ['preferences', 'i18n'],
  apply(ctx: InPageEdit) {
    ctx.i18n.define(NS, locales)
    const { Schema } = ctx
    const prefs = ctx.preferences.define(NS, {
      schema: Schema.object({
        page: Schema.boolean().default(true),
        user: Schema.boolean().default(true),
        file: Schema.boolean().default(true),
        diff: Schema.boolean().default(true),
        delay: Schema.natural().max(2000).default(150),
      }),
      form: {
        // Built in. Not `in-article-links`: that tab goes away with its feature, which this plugin
        // does not need
        category: 'general',
        title: '.prefs.title',
        description: '.prefs.description',
        fields: [
          { key: 'page', type: 'boolean', label: '.prefs.page' },
          { key: 'user', type: 'boolean', label: '.prefs.user' },
          { key: 'file', type: 'boolean', label: '.prefs.file' },
          { key: 'diff', type: 'boolean', label: '.prefs.diff', help: '.prefs.diffHelp' },
          { key: 'delay', type: 'number', label: '.prefs.delay' },
        ],
      },
    })

    ctx.plugin(shell, { delay: () => prefs.get('delay') })
    for (const key of Object.keys(extensions) as Extension[]) {
      let loaded: { dispose(): unknown } | undefined
      const toggle = (on: boolean) => {
        loaded?.dispose()
        loaded = on ? ctx.plugin(extensions[key]) : undefined
      }
      toggle(prefs.get(key))
      prefs.watch(key, toggle)
    }
    ctx.plugin(quickEditBridge)
    ctx.plugin(quickUsageBridge)
    ctx.plugin(quickDiffBridge)
  },
}
