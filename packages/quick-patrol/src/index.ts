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
      request?: object
    }>()
    const pending = new Set<number>()
    const completed = new Set<number>()
    const buttonId = (modal: CustomIPEModal) => `${namespace}-${modal.modalId}`
    const removeButton = (modal: CustomIPEModal) => {
      modal.removeButton(buttonId(modal))
      if (!modal.get$buttons('leftButtons').childElementCount &&
          !modal.get$buttons('rightButtons').childElementCount) {
        modal.get$buttons().style.display = 'none'
      }
    }

    let active = true
    ctx.effect(() => () => {
      active = false
      for (const [modal, { release }] of mounted) {
        removeButton(modal)
        release()
      }
      mounted.clear()
    })

    ctx.on('quick-diff-ui/loaded', ({ modal, options, compare }) => {
      let entry = mounted.get(modal)
      if (entry) {
        entry.request = undefined
        entry.revid = undefined
        removeButton(modal)
      }
      const revid = patrolRevision(options, compare.torevid)
      const { totitle: title, totimestamp: timestamp } = compare
      if (!revid || !title || !timestamp || completed.has(revid) ||
          !ctx.wiki.hasRight('patrol') || modal.isDestroyed) return

      if (!entry) {
        const release = modal.on(modal.Event.Destroy, () => {
          mounted.delete(modal)
          release()
        })
        entry = { release }
        mounted.set(modal, entry)
      }
      const request = entry.request = {}
      // Quick Diff replaces its content as soon as navigation starts, before the next loaded event.
      const content = modal.get$content().firstElementChild
      const viewer = ctx.wiki.userInfo
      const canAutopatrol = ctx.wiki.hasRight('autopatrol')
      const current = () => active && !modal.isDestroyed && !!content &&
        mounted.get(modal)?.request === request && modal.get$content().firstElementChild === content &&
        !completed.has(revid) && ctx.wiki.hasRight('patrol') &&
        ctx.wiki.hasRight('autopatrol') === canAutopatrol &&
        ctx.wiki.userInfo.id === viewer.id && ctx.wiki.userInfo.name === viewer.name

      void Promise.all([
        isUnpatrolled((params) => ctx.api.get(params), { revid, title, timestamp }, current,
          canAutopatrol ? undefined : viewer),
        ready,
      ]).then(([eligible, localized]) => {
        if (!eligible || !localized || !current()) return
        entry.revid = revid
        modal.addButton({
          id: buttonId(modal),
          label: t('patrol'),
          side: 'left',
          closeAfter: false,
          async method() {
            const button = this
            if (!current() || !button.isConnected || pending.has(revid)) return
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
                if (item.revid === revid) {
                  removeButton(view)
                  item.revid = undefined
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
      }).catch(() => {
        // No button was mounted unless eligibility and translation checks both succeeded.
      })
    })
  },
}
