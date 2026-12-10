import './style.scss'
import { makeLottery } from './lottery.js'

import type { InPageEdit } from '@inpageedit/core'

export default {
  name: 'retro-ads',
  inject: ['toolbox'],
  apply(ctx: InPageEdit) {
    const lang = document.documentElement.lang
    const chinese = /^zh(?:-|$)/i.test(lang)
    const traditional = /^zh-(?:hant|tw|hk|mo)(?:-|$)/i.test(lang)
    const local = (hans: string, hant: string, en: string) => traditional ? hant : chinese ? hans : en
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
          const { makeAdWall } = chinese
            ? await import('./ads-zh.js')
            : await import('./ads-en.js')
          if (lifetime.signal.aborted) return
          dialog = document.createElement('dialog')
          dialog.className = 'ipe-retro-ads'
          dialog.setAttribute('aria-labelledby', 'ipe-retro-ads-title')

          const header = document.createElement('header')
          const title = document.createElement('strong')
          title.id = 'ipe-retro-ads-title'
          title.textContent = local('神人广告 · 全是假的', '神人廣告 · 全是假的', 'Retro Ads · All fake')
          const close = document.createElement('button')
          close.type = 'button'
          close.autofocus = true
          close.textContent = local('✕ 关闭全部广告', '✕ 關閉全部廣告', '✕ Close all ads')
          close.addEventListener('click', () => dialog?.close())
          header.append(title, close)
          lottery = makeLottery(local, lifetime.signal)
          dialog.append(header, makeAdWall(), lottery)
          document.body.append(dialog)
        } finally {
          loading = false
        }
      }
      if (fromToolboxToggle && !ctx.toolbox.isOpened) return
      if (lottery) lottery.hidden = false
      dialog.showModal()
    }

    ctx.on('toolbox/toggle', ({ opened }) => {
      if (opened) void open(true)
    })
    ctx.toolbox.addButton({
      id: 'retro-ads-open',
      icon: '📺',
      tooltip: local('神人广告', '神人廣告', 'Retro Ads'),
      onClick: () => open(),
    })
  },
}
