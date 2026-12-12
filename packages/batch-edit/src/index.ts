import type { InPageEdit } from '@inpageedit/core'
import { readTitles, reviewArticle, saveArticle, waitBetweenEdits, type ReviewedEdit } from './batch.js'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import './style.css'

const id = 'batch-edit'
const diffPageSize = 100

export default {
  name: id,
  inject: ['toolbox'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define(id, { en, 'zh-hans': zhHans, 'zh-hant': zhHant }).then(() => true, () => false)
    const prefs = ctx.preferences.define(id, {
      schema: ctx.Schema.object({
        editInterval: ctx.Schema.union([ctx.Schema.natural().max(60), -2, -3, -4, -5]).default(3),
      }),
      form: { category: 'editor', title: '.title', fields: [{ key: 'editInterval', type: 'number', label: '.interval' }] },
    })
    const t = (key: keyof typeof en, params: { title?: string; count?: number; total?: number; rev?: number } = {}) =>
      ctx.$(`${id}.${key}`, params)
    const normalize = (raw: string) => {
      if (raw.startsWith(':') || /[\x00-\x1f\x7f#<>[\]{}|]|%[\da-f]{2}|&(?:#|\w+;)|^\w+:\/\//i.test(raw)) return
      try {
        const title = ctx.wikiTitle.newTitle(raw)
        if (title.getNamespaceId() === 0) return title.getPrefixedText()
      } catch { /* invalid title */ }
    }

    let enabled = true
    let opened = false
    let writing = false
    let dialog: AbortController | undefined
    ctx.effect(() => () => { enabled = false; dialog?.abort() })
    ctx.toolbox.addButton({
      id, icon: '✎', tooltip: () => t('title'),
      async onClick() {
        if (!await ready || !enabled || opened || writing) return
        const { id: userId, name: user } = ctx.wiki.userInfo
        if (!userId || !user || !ctx.wiki.hasRight('edit')) {
          ctx.modal.notify('info', { title: t('permission'), closeAfter: 4000 })
          return
        }

        const root = document.createElement('div')
        const hint = document.createElement('p')
        hint.textContent = t('hint', { count: getLimit() })
        const inputs = document.createElement('fieldset')
        const statuses = document.createElement('p')
        statuses.setAttribute('role', 'status')
        const results = document.createElement('div')
        results.className = 'ipe-batch-edit-results'
        const controls = document.createElement('div')
        root.append(hint, inputs, statuses, results, controls)

        function field(key: keyof typeof en, rows?: number) {
          const label = document.createElement('label')
          label.className = 'ipe-batch-edit-field'
          const control = document.createElement(rows ? 'textarea' : 'input')
          if (rows) (control as HTMLTextAreaElement).rows = rows
          label.append(t(key), control)
          inputs.append(label)
          return control
        }
        const pages = field('pages', 5)
        const find = field('find', 2)
        const replace = field('replace', 2)
        const summary = field('summary')
        summary.value = t('defaultSummary')

        function button(key: keyof typeof en, action: () => void) {
          const btn = document.createElement('button')
          btn.type = 'button'
          btn.textContent = t(key)
          btn.className = 'ipe-batch-edit-button'
          btn.addEventListener('click', action)
          controls.append(btn)
          return btn
        }
        const previewButton = button('preview', () => void preview())
        const saveButton = button('save', () => void save())
        const back = button('back', () => reset())
        const stop = button('stop', () => {
          operation?.abort()
          statuses.textContent = t('stopping')
          render()
        })
        const modal = ctx.modal.show({ title: t('title'), content: root, center: true })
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
        let rows: Array<{ draft: ReviewedEdit; select: HTMLInputElement; outcome: HTMLSpanElement }> = []

        function getLimit() { return ctx.wiki.hasRight('apihighlimits') ? 500 : 50 }
        function render() {
          if (!current()) return
          inputs.disabled = busy() || phase !== 'input'
          previewButton.hidden = phase !== 'input'
          previewButton.disabled = busy()
          saveButton.hidden = phase !== 'review'
          saveButton.disabled = busy() || !rows.some(row => row.select.checked)
          back.hidden = phase === 'input'
          back.disabled = busy()
          stop.hidden = !busy()
          stop.disabled = !!operation?.signal.aborted
          for (const { select } of rows) select.disabled = busy() || phase !== 'review'
        }
        function reset() {
          if (busy() || !current()) return
          phase = 'input'
          rows = []
          results.replaceChildren()
          statuses.textContent = ''
          render()
        }

        function result(message: string) {
          const item = document.createElement('p')
          item.textContent = message
          results.append(item)
        }
        function showDraft(draft: ReviewedEdit, findText: string, replaceText: string) {
          const block = document.createElement('details')
          const name = document.createElement('summary')
          name.textContent = t('previewTitle', { title: draft.title, rev: draft.revid, count: draft.replacement.matches.length })
          const select = document.createElement('input')
          select.type = 'checkbox'
          select.checked = true
          select.addEventListener('change', render)
          const label = document.createElement('label')
          label.append(select, ' ', t('include', { title: draft.title }))
          block.append(name)
          const outcome = document.createElement('span')
          label.append(outcome)
          const matches = draft.replacement.matches
          let shown = 0
          const more = document.createElement('button')
          more.type = 'button'
          more.className = 'ipe-batch-edit-button'
          more.addEventListener('click', showNext)
          function showNext() {
            const diff = document.createElement('pre')
            const chunk = matches.slice(shown, shown + diffPageSize)
            diff.textContent = chunk.map(({ start, end }) => {
              const prefix = draft.before.slice(Math.max(0, start - 35), start)
              const suffix = draft.before.slice(end, end + 35)
              return `− ${prefix}⟦${findText}⟧${suffix}\n+ ${prefix}⟦${replaceText}⟧${suffix}`
            }).join('\n\n')
            block.insertBefore(diff, more)
            shown += chunk.length
            more.hidden = shown >= matches.length
            more.textContent = t('moreMatches', { count: Math.min(diffPageSize, matches.length - shown) })
          }
          block.addEventListener('toggle', () => {
            if (!block.open || shown) return
            block.append(more)
            showNext()
          })
          results.append(label, block)
          rows.push({ draft, select, outcome })
        }

        async function preview() {
          if (!current() || busy() || phase !== 'input') return
          const selection = readTitles(pages.value, normalize)
          const findText = find.value
          const replaceText = replace.value
          if (selection.invalid) { statuses.textContent = t('invalid', { title: selection.invalid }); return }
          if (!selection.titles.length || !findText || findText === replaceText || !summary.value.trim()) {
            statuses.textContent = t('required'); return
          }
          const limit = getLimit()
          if (selection.titles.length > limit) { statuses.textContent = t('limit', { count: limit }); return }
          const { signal } = operation = new AbortController()
          render()
          rows = []
          results.replaceChildren()
          const seen = new Set<number>()
          let checked = 0
          try {
            for (const [index, title] of selection.titles.entries()) {
              if (!current()) return
              if (signal.aborted) break
              statuses.textContent = t('checking', { count: index + 1, total: selection.titles.length })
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
            statuses.textContent = signal.aborted
              ? t('previewStopped', { count: checked, total: selection.titles.length })
              : rows.length ? t('confirm', { count: rows.length }) : t('nothing')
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
          if (selected.length > limit) { statuses.textContent = t('limit', { count: limit }); return }
          const reason = summary.value.trim()
          const interval = prefs.get('editInterval')
          const slots = interval < 0 ? -interval : 1
          phase = 'done'
          const run = operation = new AbortController()
          const { signal } = run
          writing = true
          for (const row of rows) {
            row.outcome.textContent = ` · ${t(row.select.checked ? 'notSent' : 'unchecked')}`
          }
          render()
          let saved = 0
          let next = 0
          let failure: string | undefined
          async function worker() {
            while (next < selected.length && current() && !signal.aborted) {
              if (slots === 1 && next > 0 && !await waitBetweenEdits(interval, signal)) break
              if (!current() || signal.aborted) break
              const { draft, outcome } = selected[next++]
              statuses.textContent = t('saving', { title: draft.title, count: next, total: selected.length })
              outcome.textContent = ` · ${t('sending')}`
              try {
                await saveArticle(ctx.api, draft, user, reason)
                outcome.textContent = ` · ${t('saved')}`
                saved++
              } catch {
                outcome.textContent = ` · ${t('unconfirmed')}`
                failure ??= draft.title
                run.abort()
                statuses.textContent = t('stopping')
                render()
              }
            }
          }
          try {
            await Promise.all(Array.from({ length: Math.min(slots, selected.length) }, () => worker()))
            if (current()) {
              statuses.textContent = failure ? t('stopped', { title: failure, count: saved })
                : t(signal.aborted && saved < selected.length ? 'saveStopped' : 'done', { count: saved })
            }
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
