import type { CustomIPEModal, InPageEdit } from '@inpageedit/core'
import { isUnpatrolled, patrolRevision } from './revision.js'
import en from './locales/en.json'
import ja from './locales/ja.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'

const namespace = 'quick-patrol'

export default {
  name: namespace,
  inject: ['quickDiffUI', 'wiki', 'api', 'modal', 'i18n'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define(namespace, { en, ja, 'zh-hans': zhHans, 'zh-hant': zhHant })
      .then(() => true, () => false)
    const t = (key: keyof typeof en, revision?: number) =>
      ctx.$(`${namespace}.${key}`, { revision })
    const mounted = new Map<CustomIPEModal, {
      release: () => void
      revid?: number
      button?: HTMLButtonElement
    }>()
    const pending = new Set<number>()
    const completed = new Set<number>()
    const buttonId = (modal: CustomIPEModal) => `${namespace}-${modal.modalId}`

    let active = true
    ctx.effect(() => () => {
      active = false
      for (const [modal, { release }] of mounted) {
        modal.removeButton(buttonId(modal))
        release()
      }
      mounted.clear()
    })

    ctx.on('quick-diff-ui/loaded', ({ modal, options, compare }) => {
      const id = buttonId(modal)
      const existing = mounted.get(modal)
      if (existing) {
        modal.removeButton(id)
        existing.button = undefined
      }
      const revid = patrolRevision(options, compare.torevid)
      const { totitle: title, totimestamp: timestamp } = compare
      if (!revid || !title || !timestamp || completed.has(revid) ||
          !ctx.wiki.hasRight('patrol') || modal.isDestroyed) return

      if (!existing) {
        const release = modal.on(modal.Event.Destroy, () => {
          mounted.delete(modal)
          release()
        })
        mounted.set(modal, { release })
      }
      const entry = mounted.get(modal)!
      let verified = false

      modal.addButton({
        id,
        label: '',
        side: 'left',
        closeAfter: false,
        async method() {
          const button = this
          if (!verified || !active || modal.isDestroyed || !button.isConnected ||
              pending.has(revid) || completed.has(revid) || !ctx.wiki.hasRight('patrol')) return
          pending.add(revid)
          if ('disabled' in button) button.disabled = true
          button.textContent = t('working')
          try {
            const { data } = await ctx.api.postWithToken<{ patrol?: { rcid?: number } }>('patrol', {
              action: 'patrol',
              revid,
            })
            if (!data?.patrol?.rcid) throw new Error('Missing patrol result')
            completed.add(revid)
            if (!active) return
            for (const [view, item] of mounted) {
              if (item.revid === revid && item.button?.isConnected) {
                view.removeButton(item.button)
                item.button = undefined
              }
            }
            ctx.modal.notify('success', { title: t('success', revid), closeAfter: 3000 })
          } catch {
            if (!active) return
            if (button.isConnected) {
              button.textContent = t('patrol')
              if ('disabled' in button) button.disabled = false
            }
            ctx.modal.notify('error', {
              title: t('failed', revid),
              content: t('failedHint'),
              closeAfter: 5000,
            })
          } finally {
            pending.delete(revid)
          }
        },
      })

      // Own footer button only. It stays hidden until the exact RC entry is confirmed.
      // Navigating in the same modal removes its footer buttons before requesting the next diff.
      const button = Array.from(modal.get$buttons('leftButtons').querySelectorAll('button'))
        .find((el) => el.id === id)
      if (!button) {
        modal.removeButton(id)
        return
      }
      entry.button = button
      entry.revid = revid
      button.hidden = true
      button.style.display = 'none'
      const current = () => active && !modal.isDestroyed && button.isConnected && !completed.has(revid)
      void Promise.all([
        isUnpatrolled((params) => ctx.api.get(params), { revid, title, timestamp }, current),
        ready,
      ])
        .then(([eligible, localized]) => {
          if (!current()) return
          if (!eligible || !localized || !ctx.wiki.hasRight('patrol')) {
            modal.removeButton(button)
            return
          }
          button.textContent = t('patrol')
          verified = true
          button.hidden = false
          button.style.removeProperty('display')
        })
        .catch(() => {
          if (current()) modal.removeButton(button)
        })
    })
  },
}
