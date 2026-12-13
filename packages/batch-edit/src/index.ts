import type { InPageEdit } from '@inpageedit/core'
import { createListEditIcon } from './icon.js'
import { readTitles, reviewArticle, saveArticle, waitBetweenEdits, type ReviewedEdit } from './batch.js'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import './style.css'

const id = 'batch-edit'
const diffPageSize = 100

export default {
  name: id,
  inject: { toolbox: { required: true }, quickDiffUI: { required: false } },
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define(id, { en, 'zh-hans': zhHans, 'zh-hant': zhHant }).then(() => true, () => false)
    const prefs = ctx.preferences.define(id, {
      schema: ctx.Schema.object({
        summary: ctx.Schema.string().default('[IPE-NEXT] Quick batch edit'),
        editInterval: ctx.Schema.natural().max(60).default(3),
      }),
      form: {
        category: 'editor',
        title: '.title',
        fields: [
          { key: 'summary', type: 'text', label: '.defaultSummary' },
          { key: 'editInterval', type: 'number', label: '.interval' },
        ],
      },
    })
    const t = (key: keyof typeof en, params: { title?: string; count?: number; total?: number; rev?: number } = {}) =>
      ctx.$(`${id}.${key}`, params)
    const normalize = (raw: string) => {
      if (raw.startsWith(':') || /[\x00-\x1f\x7f#<>[\]{}|]|%[\da-f]{2}|&(?:#|\w+;)|^\w+:\/\//i.test(raw)) return
      try {
        const title = ctx.wikiTitle.newTitle(raw)
        if (title.getNamespaceId() >= 0) return title.getPrefixedText()
      } catch { /* invalid title */ }
    }

    let enabled = true
    let opened = false
    let writing = false
    let modalSeq = 0
    let dialog: AbortController | undefined
    ctx.effect(() => () => { enabled = false; dialog?.abort() })
    ctx.toolbox.addButton({
      id, icon: createListEditIcon(), tooltip: () => t('title'),
      async onClick() {
        if (!await ready || !enabled || opened || writing) return
        const { id: userId, name: user } = ctx.wiki.userInfo
        if (!userId || !user || !ctx.wiki.hasRight('edit')) {
          ctx.modal.notify('info', { title: t('permission'), closeAfter: 4000 })
          return
        }

        const fieldId = `${id}-${++modalSeq}`
        const root = document.createElement('div')
        root.className = 'ipe-batch-edit'
        const hint = document.createElement('div')
        hint.className = 'ipe-input-box__help'
        hint.textContent = t('hint', { count: getLimit() })
        const inputs = document.createElement('fieldset')
        inputs.className = 'ipe-batch-edit__inputs'
        const statuses = document.createElement('p')
        statuses.setAttribute('role', 'status')
        statuses.className = 'ipe-batch-edit__status'
        statuses.hidden = true
        const setStatus = (text: string) => {
          statuses.textContent = text
          statuses.hidden = !text
        }
        const results = document.createElement('div')
        results.className = 'ipe-batch-edit-results'
        results.hidden = true
        root.append(hint, inputs, statuses, results)

        function field(key: keyof typeof en, rows?: number) {
          const box = document.createElement('div')
          box.className = 'ipe-input-box'
          const label = document.createElement('label')
          label.htmlFor = `${fieldId}-${key}`
          label.textContent = t(key)
          const control = document.createElement(rows ? 'textarea' : 'input')
          control.id = `${fieldId}-${key}`
          if (rows) (control as HTMLTextAreaElement).rows = rows
          else (control as HTMLInputElement).type = 'text'
          box.append(label, control)
          inputs.append(box)
          return control
        }
        const pages = field('pages', 5)
        const find = field('find', 2)
        const replace = field('replace', 2)
        const summary = field('summary')
        summary.value = prefs.get('summary')

        const modal = ctx.modal.show({ title: t('title'), content: root, center: true, sizeClass: 'smallToMedium' })
        opened = true
        const controller = dialog = new AbortController()
        const close = () => {
          if (controller.signal.aborted) return
          controller.abort()
          dialog = undefined
          opened = false
        }
        modal.on(modal.Event.Close, close)
        modal.on(modal.Event.Destroy, close)
        const current = () => enabled && !controller.signal.aborted &&
          ctx.wiki.userInfo.id === userId && ctx.wiki.userInfo.name === user
        let operation: AbortController | undefined
        controller.signal.addEventListener('abort', () => operation?.abort(), { once: true })
        const busy = () => !!operation
        let phase: 'input' | 'review' | 'done' = 'input'
        let footerKey: string | undefined
        let rows: Array<{ draft: ReviewedEdit; label: HTMLLabelElement; select: HTMLInputElement; outcome: HTMLSpanElement }> = []

        function getLimit() { return ctx.wiki.hasRight('apihighlimits') ? 500 : 50 }
        function render() {
          if (!current()) return
          const isBusy = busy()
          inputs.disabled = isBusy || phase !== 'input'
          results.hidden = !results.childElementCount
          const rowLocked = isBusy || phase !== 'review'
          for (const { label, select } of rows) {
            select.disabled = rowLocked
            label.classList.toggle('ipe-is-disabled', rowLocked)
          }
          const nextFooterKey = `${phase}:${isBusy ? 1 : 0}`
          if (footerKey !== nextFooterKey) {
            footerKey = nextFooterKey
            const buttons = phase === 'input'
              ? [{ id: `${fieldId}-preview`, label: t('preview'), className: 'ipe-is-primary', method: () => void preview() }]
              : phase === 'review'
                ? [
                    { id: `${fieldId}-back`, label: t('back'), method: reset },
                    { id: `${fieldId}-save`, label: t('save'), className: 'ipe-is-primary', method: () => void save() },
                  ]
                : [{ id: `${fieldId}-back`, label: t('back'), method: reset }]
            if (isBusy) {
              buttons.push({
                id: `${fieldId}-stop`,
                label: t('stop'),
                className: 'ipe-is-danger',
                method: () => {
                  operation?.abort()
                  setStatus(t('stopping'))
                  render()
                },
              })
            }
            modal.setButtons(buttons)
          }
          const canSave = rows.some(row => row.select.checked)
          for (const btn of modal.get$buttons().querySelectorAll('button')) {
            if (btn.id === `${fieldId}-stop`) btn.disabled = !!operation?.signal.aborted
            else if (btn.id === `${fieldId}-save`) btn.disabled = isBusy || !canSave
            else btn.disabled = isBusy
          }
        }
        function reset() {
          if (busy() || !current()) return
          phase = 'input'
          rows = []
          results.replaceChildren()
          setStatus('')
          render()
        }

        function result(message: string) {
          const item = document.createElement('p')
          item.textContent = message
          results.append(item)
          results.hidden = false
        }
        function showDraft(draft: ReviewedEdit, findText: string, replaceText: string) {
          const block = document.createElement('details')
          const name = document.createElement('summary')
          name.textContent = t('previewTitle', { rev: draft.revid, count: draft.replacement.matches.length })
          const select = document.createElement('input')
          select.type = 'checkbox'
          select.checked = true
          select.addEventListener('change', render)
          const label = document.createElement('label')
          label.className = 'ipe-checkbox'
          const text = document.createElement('span')
          text.textContent = t('include', { title: draft.title })
          const outcome = document.createElement('span')
          outcome.className = 'ipe-batch-edit__outcome'
          label.append(select, text, outcome)
          const header = document.createElement('div')
          header.className = 'ipe-batch-edit__header'
          header.append(label)
          if (ctx.get('quickDiffUI')) {
            const diff = document.createElement('button')
            diff.type = 'button'
            diff.className = 'ipe-modal-btn ipe-is-small'
            diff.textContent = t('viewDiff')
            diff.addEventListener('click', () => {
              if (!current()) return
              // Use the same text comparison as Quick Edit's Diff tab.
              ctx.get('quickDiffUI')?.open({
                fromtitle: draft.title,
                fromtext: draft.before,
                totitle: draft.title,
                totext: draft.replacement.after,
                topst: true,
              })
            })
            header.append(diff)
          }
          block.append(name)
          const matches = draft.replacement.matches
          let shown = 0
          const more = document.createElement('button')
          more.type = 'button'
          more.className = 'ipe-modal-btn ipe-is-small'
          more.addEventListener('click', showNext)
          function showNext() {
            if (shown >= matches.length) return
            const chunk = matches.slice(shown, shown + diffPageSize)
            for (const { start, end } of chunk) {
              const prefix = draft.before.slice(Math.max(0, start - 35), start)
              const suffix = draft.before.slice(end, end + 35)
              const snippet = document.createElement('div')
              snippet.className = 'ipe-batch-edit__snippet'
              const removed = document.createElement('del')
              const added = document.createElement('ins')
              removed.textContent = findText
              added.textContent = replaceText
              snippet.append(prefix, removed, added, suffix)
              more.before(snippet)
            }
            shown += chunk.length
            const remaining = matches.length - shown
            if (remaining === 0) more.remove()
            else more.textContent = t('moreMatches', { count: Math.min(diffPageSize, remaining) })
          }
          block.addEventListener('toggle', () => {
            if (!block.open || shown) return
            block.append(more)
            showNext()
          })
          results.append(header, block)
          results.hidden = false
          rows.push({ draft, label, select, outcome })
        }

        async function preview() {
          if (!current() || busy() || phase !== 'input') return
          const selection = readTitles(pages.value, normalize)
          const findText = find.value
          const replaceText = replace.value
          if (selection.invalid) { setStatus(t('invalid', { title: selection.invalid })); return }
          if (!selection.titles.length || !findText || findText === replaceText) {
            setStatus(t('required')); return
          }
          const limit = getLimit()
          if (selection.titles.length > limit) { setStatus(t('limit', { count: limit })); return }
          const { signal } = operation = new AbortController()
          rows = []
          results.replaceChildren()
          render()
          const seen = new Set<number>()
          let checked = 0
          try {
            for (const [index, title] of selection.titles.entries()) {
              if (!current()) return
              if (signal.aborted) break
              setStatus(t('checking', { count: index + 1, total: selection.titles.length }))
              try {
                const draft = await reviewArticle(ctx.api, title, findText, replaceText)
                if (!current()) return
                if (draft && !seen.has(draft.pageid)) {
                  seen.add(draft.pageid)
                  showDraft(draft, findText, replaceText)
                } else result(t('skipped', { title }))
              } catch {
                if (current()) result(t('unverified', { title }))
              }
              checked++
            }
            if (!current()) return
            phase = rows.length ? 'review' : 'input'
            setStatus(signal.aborted
              ? t('previewStopped', { count: checked, total: selection.titles.length })
              : rows.length ? t('confirm', { count: rows.length }) : t('nothing'))
          } finally {
            operation = undefined
            render()
          }
        }

        async function save() {
          if (!current() || busy() || writing || phase !== 'review') return
          const selected = rows.filter(row => row.select.checked)
          if (!selected.length) return
          const limit = getLimit()
          if (selected.length > limit) { setStatus(t('limit', { count: limit })); return }
          const reason = summary.value.trim()
          const interval = prefs.get('editInterval')
          phase = 'done'
          const { signal } = operation = new AbortController()
          writing = true
          for (const row of rows) {
            row.outcome.textContent = ` · ${t(row.select.checked ? 'notSent' : 'unchecked')}`
          }
          render()
          let saved = 0
          try {
            for (const { draft, outcome } of selected) {
              if (saved && !await waitBetweenEdits(interval, signal)) break
              if (!current()) return
              if (signal.aborted) break
              setStatus(t('saving', { title: draft.title, count: saved + 1, total: selected.length }))
              outcome.textContent = ` · ${t('sending')}`
              try {
                await saveArticle(ctx.api, draft, user, reason)
              } catch {
                if (current()) {
                  outcome.textContent = ` · ${t('unconfirmed')}`
                  setStatus(t('stopped', { title: draft.title, count: saved }))
                }
                return
              }
              if (current()) outcome.textContent = ` · ${t('saved')}`
              saved++
            }
            if (current()) setStatus(t(signal.aborted && saved < selected.length ? 'saveStopped' : 'done', { count: saved }))
          } finally {
            operation = undefined
            writing = false
            render()
          }
        }
        render()
      },
    })
  },
}
