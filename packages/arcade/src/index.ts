import type { InPageEdit } from '@inpageedit/core'
import { createGamepadIcon } from './icon.js'
import { createGameRegistry, type ArcadeGame, type ArcadeService } from './registry.js'
import { feedingFrenzy, fishMessages } from './fish.js'
import { whack } from './whack.js'
import { match3, match3Messages } from './match3.js'
import { zuma, zumaMessages } from './zuma.js'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import './style.css'
import './match3.css'
import './zuma.css'

export type { ArcadeGame, ArcadeService } from './registry.js'

declare module '@inpageedit/core' {
  interface InPageEdit {
    ipeArcade: ArcadeService
  }
}

const id = 'arcade'
export default {
  name: id,
  inject: ['toolbox', 'modal'],
  apply(ctx: InPageEdit) {
    const t = (key: keyof typeof en, params?: Record<string, number>) => ctx.$(`${id}.${key}`, params)
    const ready = Promise.all([
      ctx.i18n.define(id, { en, 'zh-hans': zhHans, 'zh-hant': zhHant }),
      ctx.i18n.define('arcadeFish', fishMessages),
      ctx.i18n.define('arcadeMatch3', match3Messages),
      ctx.i18n.define('arcadeZuma', zumaMessages),
    ]).then(
      () => true,
      error => { ctx.logger.warn('Could not load arcade messages', error); return false },
    )
    let active = true
    let refresh: (() => void) | undefined
    let close: (() => void) | undefined
    const { register, games } = createGameRegistry(() => refresh?.())
    register(feedingFrenzy((key, vars) => ctx.$('arcadeFish.' + key, vars)))
    register(whack(t))
    register(match3((key, vars) => ctx.$('arcadeMatch3.' + key, vars)))
    register(zuma(key => ctx.$('arcadeZuma.' + key)))
    ctx.set('ipeArcade', { register })

    ctx.effect(() => () => {
      active = false
      close?.()
    })

    ctx.toolbox.addButton({
      id,
      icon: createGamepadIcon(),
      tooltip: () => t('title'),
      async onClick() {
        if (!await ready || !active || close) return

        const root = document.createElement('div')
        root.className = 'ipe-arcade'
        let current: { game: ArcadeGame; controller: AbortController; dispose?: () => void } | undefined

        function stopGame() {
          if (!current) return
          const { controller, dispose } = current
          current = undefined
          controller.abort()
          try {
            dispose?.()
          } catch (error) {
            ctx.logger.warn('Could not dispose an arcade game', error)
          }
        }

        function button(label: string, onClick: () => void) {
          const el = document.createElement('button')
          el.type = 'button'
          el.textContent = label
          el.addEventListener('click', onClick)
          return el
        }

        function menu(focus = false) {
          stopGame()
          const list = document.createElement('div')
          list.className = 'ipe-arcade__menu'
          for (const game of games.values()) {
            let label = game.id
            try {
              label = (typeof game.title === 'function' ? game.title() : game.title) || game.id
            } catch (error) {
              ctx.logger.warn('Could not read arcade game title', error)
            }
            list.append(button(label, () => play(game)))
          }
          root.replaceChildren(list)
          if (focus && list.firstElementChild instanceof HTMLElement) list.firstElementChild.focus({ preventScroll: true })
        }

        function play(game: ArcadeGame) {
          if (!active || games.get(game.id) !== game) return
          stopGame()
          const controller = new AbortController()
          const entry: NonNullable<typeof current> = { game, controller }
          current = entry
          const back = button(t('back'), () => menu(true))
          const panel = document.createElement('div')
          root.replaceChildren(back, panel)
          back.focus({ preventScroll: true })
          try {
            const dispose = game.mount(panel, controller.signal)
            if (typeof dispose === 'function') {
              if (controller.signal.aborted) dispose()
              else entry.dispose = dispose
            }
          } catch (error) {
            ctx.logger.warn('Could not open arcade game', error)
            if (current === entry) {
              stopGame()
              panel.textContent = t('error')
            }
          }
        }

        menu()
        const modal = ctx.modal.show({ title: t('title'), content: root, center: true, sizeClass: 'medium' })
        const cleanup = () => {
          refresh = undefined
          close = undefined
          stopGame()
        }
        refresh = () => {
          if (!current || games.get(current.game.id) !== current.game) menu(!!current)
        }
        const closeWindow = () => {
          cleanup()
          if (!modal.isDestroyed) modal.close()
        }
        close = closeWindow
        const onClose = () => {
          if (close === closeWindow) cleanup()
        }
        modal.on(modal.Event.Close, onClose)
        modal.on(modal.Event.Destroy, onClose)
      },
    })
  },
}
