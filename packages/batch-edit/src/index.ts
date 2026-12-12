import type { InPageEdit } from '@inpageedit/core'
import { readTitles, reviewArticle, saveArticle, waitBetweenEdits, type ReviewedEdit } from './batch.js'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import './style.css'

const id = 'batch-edit'

export default {
  name: id,
  inject: ['toolbox'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define(id, { en, 'zh-hans': zhHans, 'zh-hant': zhHant }).then(() => true, () => false)
    const prefs = ctx.preferences.define(id, {
      schema: ctx.Schema.object({ editInterval: ctx.Schema.natural().max(60).default(3) }),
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
        let busy = false
        let phase: 'input' | 'review' | 'done' = 'input'
        let rows: Array<{ draft: ReviewedEdit; select: HTMLInputElement }> = []

        function getLimit() { return ctx.wiki.hasRight('apihighlimits') ? 500 : 50 }
        function render() {
          if (!current()) return
          inputs.disabled = busy || phase !== 'input'
          previewButton.hidden = phase !== 'input'
          previewButton.disabled = busy
          saveButton.hidden = phase !== 'review'
          saveButton.disabled = busy || !rows.some(row => row.select.checked)
          back.hidden = phase === 'input'
          back.disabled = busy
          for (const { select } of rows) select.disabled = busy || phase !== 'review'
        }
        function reset() {
          if (busy || !current()) return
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
          // Render only when opened; show exact removed/added text with context for each occurrence.
          block.addEventListener('toggle', () => {
            if (!block.open || block.childElementCount > 1) return
            const diff = document.createElement('pre')
            diff.textContent = draft.replacement.matches.map(({ start, end }) => {
              const prefix = draft.before.slice(Math.max(0, start - 35), start)
              const suffix = draft.before.slice(end, end + 35)
              return `− ${prefix}⟦${findText}⟧${suffix}\n+ ${prefix}⟦${replaceText}⟧${suffix}`
            }).join('\n\n')
            block.append(diff)
          })
          results.append(label, block)
          rows.push({ draft, select })
        }

        async function preview() {
          if (!current() || busy || phase !== 'input') return
          const selection = readTitles(pages.value, normalize)
          const findText = find.value
          const replaceText = replace.value
          if (selection.invalid) { statuses.textContent = t('invalid', { title: selection.invalid }); return }
          if (!selection.titles.length || !findText || findText === replaceText || !summary.value.trim()) {
            statuses.textContent = t('required'); return
          }
          const limit = getLimit()
          if (selection.titles.length > limit) { statuses.textContent = t('limit', { count: limit }); return }
          busy = true
          render()
          rows = []
          results.replaceChildren()
          const seen = new Set<number>()
          try {
            for (const [index, title] of selection.titles.entries()) {
              if (!current()) return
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
            }
            if (!current()) return
            phase = rows.length ? 'review' : 'input'
            statuses.textContent = rows.length ? t('confirm', { count: rows.length }) : t('nothing')
          } finally {
            busy = false
            render()
          }
        }

        async function save() {
          if (!current() || busy || writing || phase !== 'review') return
          const selected = rows.filter(row => row.select.checked)
          if (!selected.length) return
          const limit = getLimit()
          if (selected.length > limit) { statuses.textContent = t('limit', { count: limit }); return }
          const reason = summary.value.trim()
          const interval = prefs.get('editInterval')
          phase = 'done'
          writing = busy = true
          render()
          let saved = 0
          try {
            for (const { draft } of selected) {
              if (saved && !await waitBetweenEdits(interval, controller.signal)) return
              if (!current()) return
              statuses.textContent = t('saving', { title: draft.title, count: saved + 1, total: selected.length })
              try {
                await saveArticle(ctx.api, draft, user, reason)
              } catch {
                if (current()) statuses.textContent = t('stopped', { title: draft.title, count: saved })
                return
              }
              saved++
            }
            if (current()) statuses.textContent = t('done', { count: saved })
          } finally {
            writing = busy = false
            render()
          }
        }
        render()
      },
    })
  },
}
