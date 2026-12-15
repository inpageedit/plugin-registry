import './style.scss'
import { createTvIcon } from './icon.js'
import { makeLottery } from './lottery.js'
import en from './locales/en.json'
import ja from './locales/ja.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'

import type { Translate } from './messages.js'

import type { InPageEdit } from '@inpageedit/core'

export default {
  name: 'retro-ads',
  inject: ['toolbox', 'i18n'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define('retroAds', { en, ja, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const t: Translate = (key) => ctx.$(`retroAds.${key}`)
    const host = location.hostname.toLowerCase().replace(/\.$/, '')
    const moegirl = host === 'moegirl.org.cn' || host.endsWith('.moegirl.org.cn')
    // Pick once so reopening the dialog or switching locales doesn't re-roll the banner.
    const banner = moegirl && Math.random() < 0.5 ? 'moegirl' : 'rent'
    let refreshLabels: (() => void) | undefined
    let dialog: HTMLDialogElement | undefined
    let loading = false
    let lottery: HTMLElement | undefined
    const lifetime = new AbortController()
    ctx.effect(() => () => {
      lifetime.abort()
      dialog?.close()
      dialog?.remove()
    })

    async function open(fromToolboxToggle = false) {
      if (lifetime.signal.aborted || loading || dialog?.open) return
      if (!dialog) {
        loading = true
        try {
          const [{ makeAdWall }] = await Promise.all([import('./ads.js'), ready])
          if (lifetime.signal.aborted) return
          dialog = document.createElement('dialog')
          dialog.className = 'ipe-retro-ads'
          dialog.setAttribute('aria-labelledby', 'ipe-retro-ads-title')

          const header = document.createElement('header')
          const title = document.createElement('strong')
          title.id = 'ipe-retro-ads-title'
          const close = document.createElement('button')
          close.type = 'button'
          close.autofocus = true
          close.addEventListener('click', () => dialog?.close())
          header.append(title, close)
          const wheel = makeLottery(t, lifetime.signal)
          lottery = wheel.card
          let wall = makeAdWall(t, banner)
          dialog.append(header, wall, lottery)
          refreshLabels = () => {
            title.textContent = t('dialog.title')
            close.textContent = t('dialog.close')
            const next = makeAdWall(t, banner)
            wall.replaceWith(next)
            wall = next
            wheel.renderLabels()
          }
          title.textContent = t('dialog.title')
          close.textContent = t('dialog.close')
          document.body.append(dialog)
        } finally {
          loading = false
        }
      }
      if (fromToolboxToggle && !ctx.toolbox.isOpened) return
      if (lottery) lottery.hidden = false
      dialog.showModal()
    }

    ctx.on('i18n/changed', () => refreshLabels?.())
    ctx.on('toolbox/toggle', ({ opened }) => {
      if (opened) void open(true)
    })
    void ready.then(() => {
      if (lifetime.signal.aborted) return
      ctx.toolbox.addButton({
        id: 'retro-ads-open',
        icon: createTvIcon(),
        tooltip: () => t('toolbox.tooltip'),
        onClick: () => open(),
      })
    })
  },
}
