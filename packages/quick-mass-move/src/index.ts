import type { InPageEdit } from '@inpageedit/core'
import { createMoveRowsIcon } from './icon.js'
import { moveOne, parsePairs, pause, PlanError, prepare, type MoveOptions, type Row } from './move.js'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import './style.css'

const id = 'quick-mass-move'

export default {
  name: id,
  inject: ['toolbox'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define(id, { en, 'zh-hans': zhHans, 'zh-hant': zhHant }).then(() => true, () => false)
    const prefs = ctx.preferences.define(id, {
      schema: ctx.Schema.object({
        reason: ctx.Schema.string().default('[IPE-NEXT] Quick batch move'),
        interval: ctx.Schema.natural().max(60).default(3),
      }),
      form: {
        category: 'editor',
        title: '.title',
        fields: [
          { key: 'reason', type: 'text', label: '.defaultReason' },
          { key: 'interval', type: 'number', label: '.interval' },
        ],
      },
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
    let modalSeq = 0
    let dialog: AbortController | undefined
    ctx.effect(() => () => {
      enabled = false
      dialog?.abort()
    })
    ctx.toolbox.addButton({
      id, icon: createMoveRowsIcon(), tooltip: () => t('title'),
      disabled: () => !ctx.wiki.hasRight('move'),
      async onClick() {
        if (!await ready || !enabled || writing || dialog) return
        const viewer = ctx.wiki.userInfo
        if (!viewer.id || !viewer.name || !ctx.wiki.hasRight('move')) return
        const controller = dialog = new AbortController()
        const current = () => enabled && !controller.signal.aborted && ctx.wiki.hasRight('move') &&
          ctx.wiki.userInfo.id === viewer.id && ctx.wiki.userInfo.name === viewer.name
        const fieldId = `${id}-${++modalSeq}`
        const form = document.createElement('form')
        form.className = 'ipe-quick-mass-move'
        form.style.cssText = 'display:flex;flex-direction:column;gap:1rem'
        form.addEventListener('submit', e => e.preventDefault())

        const pairsBox = document.createElement('div')
        pairsBox.className = 'ipe-input-box'
        const pairsLabel = document.createElement('label')
        pairsLabel.htmlFor = `${fieldId}-pairs`
        pairsLabel.textContent = t('pairs')
        const pairs = document.createElement('textarea')
        pairs.id = `${fieldId}-pairs`
        pairs.rows = 8
        pairs.placeholder = 'Old title → New title'
        const instruction = document.createElement('div')
        instruction.className = 'ipe-input-box__help'
        instruction.textContent = t('instructions', { count: limit() })
        pairsBox.append(pairsLabel, pairs, instruction)

        const reasonBox = document.createElement('div')
        reasonBox.className = 'ipe-input-box'
        const reasonLabel = document.createElement('label')
        reasonLabel.htmlFor = `${fieldId}-reason`
        reasonLabel.textContent = t('reason')
        const reason = document.createElement('input')
        reason.id = `${fieldId}-reason`
        reason.type = 'text'
        reason.placeholder = t('reason')
        reason.value = prefs.get('reason')
        reasonBox.append(reasonLabel, reason)

        const optionsGroup = document.createElement('fieldset')
        optionsGroup.style.cssText = 'border:0;margin:0;padding:0;min-width:0'
        const legend = document.createElement('legend')
        legend.style.cssText = 'font-size:13px;font-weight:700;margin-bottom:6px;padding:0'
        legend.textContent = t('options')
        const optionsRow = document.createElement('div')
        optionsRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center'
        optionsGroup.append(legend, optionsRow)
        function checkbox(key: keyof typeof en, checked = false) {
          const label = document.createElement('label')
          label.className = 'ipe-checkbox'
          const box = document.createElement('input')
          box.type = 'checkbox'
          box.checked = checked
          const text = document.createElement('span')
          text.textContent = t(key)
          label.append(box, text)
          optionsRow.append(label)
          return { label, box }
        }
        const talk = checkbox('moveTalk', true)
        const subpages = checkbox('moveSubpages')
        const noRedirect = checkbox('noRedirect')
        const optionsAllowed = (options: MoveOptions) =>
          (!options.subpages || ctx.wiki.hasRight('move-subpages')) &&
          (!options.noRedirect || ctx.wiki.hasRight('suppressredirect'))
        const status = document.createElement('p')
        status.setAttribute('role', 'status')
        status.style.margin = '0'
        status.hidden = true
        const setStatus = (text: string) => {
          status.textContent = text
          status.hidden = !text
        }
        const mapping = document.createElement('ol')
        mapping.style.cssText = 'margin:0;padding-inline-start:1.5em;max-height:35vh;overflow:auto'
        mapping.hidden = true
        form.append(pairsBox, reasonBox, optionsGroup, status, mapping)
        const modal = ctx.modal.show({ title: t('title'), content: form, center: true, sizeClass: 'smallToMedium' })
        const close = () => {
          controller.abort()
          if (dialog === controller) dialog = undefined
        }
        modal.on(modal.Event.Close, close)
        modal.on(modal.Event.Destroy, close)

        let busy = false
        let confirmMode: boolean | undefined
        let plan: { rows: Row[]; reason: string; options: MoveOptions } | undefined
        const resetPlan = () => {
          if (busy || !current()) return
          plan = undefined
          mapping.replaceChildren()
          setStatus('')
          render()
        }
        function render() {
          const locked = busy || !!plan
          pairs.disabled = reason.disabled = locked
          optionsGroup.disabled = locked
          for (const item of [talk, subpages, noRedirect]) {
            item.label.classList.toggle('ipe-is-disabled', locked)
          }
          const syncPermission = (item: typeof talk, allowed: boolean) => {
            item.label.hidden = !allowed
            // .ipe-ui .ipe-checkbox sets display: inline-flex, overriding UA [hidden]
            item.label.style.display = allowed ? '' : 'none'
            item.box.disabled = !allowed
            if (!allowed) item.box.checked = false
          }
          syncPermission(subpages, ctx.wiki.hasRight('move-subpages'))
          syncPermission(noRedirect, ctx.wiki.hasRight('suppressredirect'))
          mapping.hidden = !mapping.childElementCount
          if (confirmMode !== !!plan) {
            confirmMode = !!plan
            modal.setButtons(confirmMode
              ? [
                  { label: t('back'), method: resetPlan },
                  { label: t('confirm'), className: 'ipe-is-primary', method: () => void run() },
                ]
              : [
                  { label: t('preview'), className: 'ipe-is-primary', method: () => void preflight() },
                ])
          }
          for (const button of modal.get$buttons().querySelectorAll('button')) {
            button.disabled = busy
          }
        }

        async function preflight() {
          if (!current() || busy || plan) return
          busy = true
          mapping.replaceChildren()
          setStatus(t('checking'))
          render()
          try {
            const options = { talk: talk.box.checked, subpages: subpages.box.checked, noRedirect: noRedirect.box.checked }
            if (!optionsAllowed(options)) {
              setStatus(t('optionsDenied'))
              return
            }
            const rows = await prepare(ctx.api, parsePairs(pairs.value, normalize, limit()), viewer.name, current, options)
            if (!current()) return
            for (const row of rows) {
              const item = document.createElement('li')
              item.textContent = `${row.from} → ${row.to}`
              mapping.append(item)
            }
            plan = { rows, reason: reason.value.trim(), options }
            setStatus([
              t('warning', { count: rows.length }),
              t(options.talk ? 'talkOn' : 'talkOff'),
              t(options.subpages ? 'subpagesOn' : 'subpagesOff'),
              t(options.noRedirect ? 'redirectOff' : 'redirectOn'),
            ].join(' '))
          } catch (error) {
            if (current()) setStatus(error instanceof PlanError ? t(error.code, { detail: error.detail }) : t('failed'))
          } finally {
            busy = false
            render()
          }
        }

        async function run() {
          if (!current() || busy || !plan) return
          if (plan.rows.length > limit()) {
            setStatus(t('limit', { detail: String(limit()) }))
            return
          }
          const { rows, reason: summary, options } = plan
          const interval = prefs.get('interval')
          writing = busy = true
          render()
          let count = 0
          try {
            for (const [index, row] of rows.entries()) {
              if (index && !await pause(interval, controller.signal)) return
              if (!current()) return
              if (!optionsAllowed(options)) {
                setStatus(`${t('optionsDenied')} ${t('done', { count })}`)
                return
              }
              setStatus(t('moving', { detail: row.from }))
              const mark = (result: keyof typeof en) => {
                if (current()) mapping.children[index]?.append(` — ${t(result)}`)
              }
              try {
                const moved = await moveOne(ctx.api, row, viewer.name, summary, () => current() && optionsAllowed(options), options)
                if (!moved) {
                  if (current()) setStatus(`${t('optionsDenied')} ${t('done', { count })}`)
                  return
                }
                count++
                if (moved !== 'moved') {
                  mark(moved)
                  if (current()) setStatus(`${t(moved, { detail: row.from })} ${t('done', { count })}`)
                  return
                }
                mark('moved')
              } catch (error) {
                mark(error instanceof PlanError ? 'notMoved' : 'unconfirmed')
                if (current()) {
                  setStatus(error instanceof PlanError
                    ? `${t(error.code, { detail: error.detail })} ${t('done', { count })}`
                    : t('stopped', { detail: row.from, count }))
                }
                return
              }
            }
            if (current()) setStatus(t('done', { count }))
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
