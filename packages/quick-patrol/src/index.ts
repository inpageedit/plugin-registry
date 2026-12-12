import type { CustomIPEModal, InPageEdit } from '@inpageedit/core'
import { patrolRevision } from './revision.js'
import en from './locales/en.json'
import ja from './locales/ja.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'

const namespace = 'quick-patrol'

export default {
  name: namespace,
  inject: ['quickDiffUI', 'wiki', 'api', 'modal', 'i18n'],
  apply(ctx: InPageEdit) {
    void ctx.i18n.define(namespace, { en, ja, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const t = (key: keyof typeof en, revision?: number) =>
      ctx.$(`${namespace}.${key}`, { revision })
    const mounted = new Map<CustomIPEModal, () => void>()
    const pending = new Set<number>()
    const completed = new Set<number>()
    const buttonId = (modal: CustomIPEModal) => `${namespace}-${modal.modalId}`

    let active = true
    ctx.effect(() => () => {
      active = false
      for (const [modal, release] of mounted) {
        modal.removeButton(buttonId(modal))
        release()
      }
      mounted.clear()
    })

    ctx.on('quick-diff-ui/loaded', ({ modal, options, compare }) => {
      const id = buttonId(modal)
      if (mounted.has(modal)) modal.removeButton(id)
      const revid = patrolRevision(options, compare.torevid)
      if (!revid || completed.has(revid) || !ctx.wiki.hasRight('patrol') || modal.isDestroyed) return

      if (!mounted.has(modal)) {
        const release = modal.on(modal.Event.Destroy, () => {
          mounted.delete(modal)
          release()
        })
        mounted.set(modal, release)
      }

      modal.addButton({
        id,
        label: t('patrol'),
        side: 'left',
        closeAfter: false,
        async method() {
          const button = this
          if (!active || modal.isDestroyed || !button.isConnected || pending.has(revid)) return
          if (!ctx.wiki.hasRight('patrol')) return
          if (completed.has(revid)) {
            if ('disabled' in button) button.disabled = true
            button.textContent = t('done')
            return
          }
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
            if (button.isConnected) button.textContent = t('done')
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
    })
  },
}
