import type { InPageEdit } from '@inpageedit/core'
import { moveOne, parsePairs, pause, PlanError, prepare, type Row } from './move.js'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'

const id = 'quick-mass-move'

export default {
  name: id,
  inject: ['toolbox'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define(id, { en, 'zh-hans': zhHans, 'zh-hant': zhHant }).then(() => true, () => false)
    const prefs = ctx.preferences.define(id, {
      schema: ctx.Schema.object({ interval: ctx.Schema.natural().max(60).default(3) }),
      form: { category: 'editor', title: '.title', fields: [{ key: 'interval', type: 'number', label: '.interval' }] },
    })
    const t = (key: keyof typeof en, params: { detail?: string; count?: number } = {}) => ctx.$(`${id}.${key}`, params)
    const limit = () => ctx.wiki.hasRight('apihighlimits') ? 500 : 50
    const normalize = (raw: string) => {
      if (!raw || raw.startsWith(':') || /[\x00-\x1f\x7f#<>[\]{}|]|%[\da-f]{2}|&(?:#|\w+;)/i.test(raw) || /^\w+:\/\//.test(raw)) return
      try {
        const title = ctx.wikiTitle.newTitle(raw)
        const ns = title.getNamespaceId()
        if (ns >= 0 && ns !== 6 && ns !== 8) return title.getPrefixedText()
      } catch { /* invalid title */ }
    }
    let enabled = true
    let writing = false
    let dialog: AbortController | undefined
    ctx.effect(() => () => {
      enabled = false
      dialog?.abort()
    })
    ctx.toolbox.addButton({
      id, icon: '↪', tooltip: () => t('title'),
      disabled: () => !ctx.wiki.hasRight('move'),
      async onClick() {
        if (!await ready || !enabled || writing || dialog) return
        const viewer = ctx.wiki.userInfo
        if (!viewer.id || !viewer.name || !ctx.wiki.hasRight('move')) return
        const controller = dialog = new AbortController()
        const current = () => enabled && !controller.signal.aborted && ctx.wiki.hasRight('move') &&
          ctx.wiki.userInfo.id === viewer.id && ctx.wiki.userInfo.name === viewer.name
        const form = document.createElement('div')
        const instruction = document.createElement('p')
        instruction.textContent = t('instructions', { count: limit() })
        const pairs = document.createElement('textarea')
        pairs.rows = 8
        pairs.style.width = '100%'
        pairs.placeholder = 'Old title → New title'
        pairs.setAttribute('aria-label', t('pairs'))
        const reason = document.createElement('input')
        reason.type = 'text'
        reason.placeholder = t('reason')
        reason.setAttribute('aria-label', t('reason'))
        const status = document.createElement('p')
        status.setAttribute('role', 'status')
        const mapping = document.createElement('ol')
        mapping.style.maxHeight = '35vh'
        mapping.style.overflow = 'auto'
        const makeButton = (key: keyof typeof en, callback: () => void) => {
          const button = document.createElement('button')
          button.type = 'button'
          button.textContent = t(key)
          button.addEventListener('click', callback)
          return button
        }
        const preview = makeButton('preview', () => void preflight())
        const submit = makeButton('confirm', () => void run())
        const reset = makeButton('back', () => {
          if (busy || !current()) return
          plan = undefined
          mapping.replaceChildren()
          status.textContent = ''
          render()
        })
        form.append(instruction, pairs, reason, ' ', preview, submit, ' ', reset, status, mapping)
        const modal = ctx.modal.show({ title: t('title'), content: form, center: true })
        const close = () => {
          controller.abort()
          if (dialog === controller) dialog = undefined
        }
        modal.on(modal.Event.Close, close)
        modal.on(modal.Event.Destroy, close)

        let busy = false
        let plan: { rows: Row[]; reason: string } | undefined
        function render() {
          pairs.disabled = reason.disabled = busy || !!plan
          preview.hidden = !!plan
          preview.disabled = busy
          submit.hidden = reset.hidden = !plan
          submit.disabled = reset.disabled = busy
        }

        async function preflight() {
          if (!current() || busy || plan) return
          busy = true
          mapping.replaceChildren()
          render()
          status.textContent = t('checking')
          try {
            const rows = await prepare(ctx.api, parsePairs(pairs.value, normalize, limit()), viewer.name, current)
            if (!current()) return
            for (const row of rows) {
              const item = document.createElement('li')
              item.textContent = `${row.from} → ${row.to}`
              mapping.append(item)
            }
            plan = { rows, reason: reason.value.trim() || t('defaultReason') }
            status.textContent = t('warning', { count: rows.length })
          } catch (error) {
            if (current()) status.textContent = error instanceof PlanError ? t(error.code, { detail: error.detail }) : t('failed')
          } finally {
            busy = false
            render()
          }
        }

        async function run() {
          if (!current() || busy || !plan) return
          if (plan.rows.length > limit()) {
            status.textContent = t('limit', { detail: String(limit()) })
            return
          }
          const { rows, reason: summary } = plan
          const interval = prefs.get('interval')
          writing = busy = true
          render()
          let count = 0
          try {
            for (const row of rows) {
              if (count && !await pause(interval, controller.signal)) return
              if (!current()) return
              status.textContent = t('moving', { detail: row.from, count })
              try {
                if (!await moveOne(ctx.api, row, viewer.name, summary, current)) return
              } catch (error) {
                if (current()) {
                  status.textContent = error instanceof PlanError
                    ? `${t(error.code, { detail: error.detail })} ${t('done', { count })}`
                    : t('stopped', { detail: row.from, count })
                }
                return
              }
              count++
              ;(mapping.children[count - 1] as HTMLElement).append(` — ${t('moved')}`)
            }
            if (current()) status.textContent = t('done', { count })
          } finally {
            plan = undefined
            writing = busy = false
            render()
          }
        }
        render()
      },
    })
  },
}
