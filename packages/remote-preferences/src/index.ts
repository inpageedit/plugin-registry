import type { InPageEdit } from '@inpageedit/core'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import { fetchSettings, groupSettings, parseSettings, parseSource, TTL } from './source.js'

const NS = 'remotePreferences'

export default {
  name: 'remote-preferences',
  inject: ['preferences', 'storage', 'i18n', 'wiki'],
  apply(ctx: InPageEdit) {
    ctx.i18n.define(NS, { en, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const prefs = ctx.preferences.define(NS, {
      schema: ctx.Schema.object({ url: ctx.Schema.string().default('') }),
      form: {
        category: 'general',
        title: '.title',
        fields: [{ key: 'url', type: 'text', label: '.url', help: '.help' }],
      },
    })
    const source = prefs.get('url').trim()
    if (!source) return
    const controller = new AbortController()
    ctx.effect(() => () => controller.abort())
    // Do not return this promise from apply: neither storage nor HTTP gates startup.
    void load().catch(() => ctx.logger(NS).warn('Could not load remote preferences'))

    async function load() {
      const url = parseSource(source)
      const account = ctx.wiki.userInfo
      const key = JSON.stringify([account.id, account.name, url.href])
      const db = ctx.storage.createDatabase<unknown>(NS, { version: 1 })
      const retry = ctx.storage.createDatabase<boolean>(NS + '-retry', { ttl: 60_000 })
      const { signal } = controller
      const cached = await db.getEntry(key).catch(() => undefined)
      let value: ReturnType<typeof parseSettings> | undefined
      if (cached) {
        try {
          value = parseSettings(cached.value)
        } catch {
          // Treat an unreadable cache as a miss.
        }
      }
      const apply = (settings: NonNullable<typeof value>) => {
        if (signal.aborted) return
        for (const [namespace, fields] of groupSettings(settings)) {
          ctx.preferences.lock(namespace, fields)
        }
      }
      if (value) {
        apply(value)
        if (cached && Date.now() - cached.time < TTL) return
      }
      if (signal.aborted || await retry.get(key).catch(() => undefined)) return
      try {
        const settings = await fetchSettings(url, signal)
        if (signal.aborted) return
        if (!value) apply(settings)
        // When a cached copy already controls this page, use the refresh next time.
        await db.set(key, settings).catch(() => {})
      } catch (error) {
        if (signal.aborted) return
        await retry.set(key, true).catch(() => {})
        if (!value) throw error
      }
    }
  },
}
