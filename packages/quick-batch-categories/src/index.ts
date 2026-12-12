import type { InPageEdit } from '@inpageedit/core'
import { existingCategory, listMembers, previewMember, saveMember, waitForEditInterval, type Member, type PlannedEdit } from './batch.js'
import type { CategoryOperation, NormalizeCategory } from './category.js'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import './style.css'

const id = 'quick-batch-categories'
const operations = ['add', 'move', 'remove'] as const

export default {
  name: id,
  inject: ['toolbox'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define(id, { en, 'zh-hans': zhHans, 'zh-hant': zhHant }).then(() => true, () => false)
    const prefs = ctx.preferences.define(id, {
      schema: ctx.Schema.object({ editInterval: ctx.Schema.natural().max(60).default(3) }),
      form: {
        category: 'editor',
        title: '.title',
        fields: [{ key: 'editInterval', type: 'number', label: '.editInterval' }],
      },
    })
    if (ctx.currentPage.wikiTitle?.getNamespaceId() !== 14) return
    const t = (key: keyof typeof en, params: { count?: number; title?: string } = {}) => ctx.$(`${id}.${key}`, params)
    const categoryTitle = (input: string, allowBare = false) => {
      const raw = input.trim()
      if (!raw || raw.startsWith(':') || /[\x00-\x1f\x7f#<>[\]{}|]|%[\da-f]{2}|&(?:#|\w+;)/i.test(raw)) return
      try {
        const explicit = ctx.wikiTitle.newTitle(raw)
        const title = allowBare && explicit.getNamespaceId() === 0 ? ctx.wikiTitle.newTitle(raw, 14) : explicit
        if (title.getNamespaceId() !== 14) return
        return { key: title.getMainDBKey(), text: title.getPrefixedText() }
      } catch { return }
    }
    const normalize: NormalizeCategory = input => categoryTitle(input)
    let active = true
    let opened = false
    let writing = false
    let dialog: AbortController | undefined
    ctx.effect(() => () => {
      active = false
      dialog?.abort()
    })
    ctx.toolbox.addButton({
      id, icon: '📂', tooltip: () => t('title'),
      async onClick() {
        if (!await ready || !active || opened || writing) return
        const currentTitle = ctx.currentPage.wikiTitle
        if (currentTitle?.getNamespaceId() !== 14) return
        const source = normalize(currentTitle.getPrefixedText())
        if (!source) return
        const { id: viewerId, name: viewer } = ctx.wiki.userInfo
        if (!viewerId || !viewer || !ctx.wiki.hasRight('edit')) {
          ctx.modal.notify('info', { title: t('signIn'), closeAfter: 4000 })
          return
        }

        const selectionLimit = () => ctx.wiki.hasRight('apihighlimits') ? 500 : 50
        const wrapper = document.createElement('div')
        wrapper.className = 'ipe-quick-batch-categories'
        const mode = document.createElement('select')
        mode.setAttribute('aria-label', t('operation'))
        for (const op of operations) mode.add(new Option(t(op), op))
        const targetInput = document.createElement('input')
        targetInput.type = 'text'
        targetInput.placeholder = t('target')
        targetInput.setAttribute('aria-label', t('target'))
        const note = document.createElement('p')
        note.textContent = t('hint', { count: selectionLimit(), title: source.text })
        const status = document.createElement('p')
        status.setAttribute('role', 'status')
        status.setAttribute('aria-live', 'polite')
        const membersList = document.createElement('ul')
        const results = document.createElement('ul')
        const buttons = document.createElement('div')
        buttons.className = 'ipe-quick-batch-categories__buttons'
        const button = (label: string, callback: () => void) => {
          const el = document.createElement('button')
          el.type = 'button'
          el.textContent = label
          el.addEventListener('click', callback)
          return el
        }
        const load = button(t('more'), () => void loadMore())
        const preview = button(t('preview'), () => void prepare())
        const apply = button(t('apply'), () => void submit())
        const cancel = button(t('cancel'), () => {
          planned = undefined
          results.replaceChildren()
          status.textContent = ''
          render()
        })
        buttons.append(load, preview, apply, cancel)
        wrapper.append(note, mode, ' ', targetInput, status, membersList, results, buttons)
        const modal = ctx.modal.show({ title: t('title'), content: wrapper, center: true })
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
        const current = () => active && !controller.signal.aborted && ctx.wiki.userInfo.id === viewerId && ctx.wiki.userInfo.name === viewer
        const boxes = new Map<number, HTMLInputElement>()
        const selected = new Map<number, Member>()
        const cursors = new Set<string>()
        let cursor: { continue: string; cmcontinue: string } | undefined
        let exhausted = false
        let busy = false
        let planned: { rows: PlannedEdit[]; summary: string } | undefined
        mode.addEventListener('change', render)

        function render() {
          if (!current()) return
          const reviewing = !!planned
          mode.disabled = targetInput.disabled = busy || reviewing
          targetInput.hidden = mode.value === 'remove'
          membersList.hidden = reviewing
          for (const check of membersList.querySelectorAll<HTMLInputElement>('input')) check.disabled = busy || reviewing
          load.disabled = busy
          load.hidden = exhausted || reviewing
          preview.disabled = busy || !selected.size
          preview.hidden = reviewing
          apply.disabled = busy
          apply.hidden = cancel.hidden = !reviewing
        }

        async function loadMore() {
          if (!current() || busy || exhausted || planned) return
          busy = true
          status.textContent = t('loading')
          render()
          try {
            const response = await listMembers(ctx.api, source!, cursor)
            if (!current()) return
            for (const member of response.members) {
              if (!member.pageid || !member.title || boxes.has(member.pageid)) continue
              const li = document.createElement('li')
              const label = document.createElement('label')
              const checkbox = document.createElement('input')
              checkbox.type = 'checkbox'
              boxes.set(member.pageid, checkbox)
              checkbox.addEventListener('change', () => {
                const limit = selectionLimit()
                if (checkbox.checked && selected.size >= limit) {
                  checkbox.checked = false
                  status.textContent = t('limit', { count: limit })
                  return
                }
                if (checkbox.checked) selected.set(member.pageid, member)
                else selected.delete(member.pageid)
                status.textContent = t('selected', { count: selected.size })
                render()
              })
              label.append(checkbox, ' ', member.title)
              li.append(label)
              membersList.append(li)
            }
            cursor = response.cursor
            exhausted = !cursor || cursors.has(cursor.cmcontinue)
            if (cursor) cursors.add(cursor.cmcontinue)
            status.textContent = boxes.size ? t('selected', { count: selected.size }) : t('empty')
          } catch {
            if (current()) status.textContent = t('loadFailed')
          } finally {
            busy = false
            render()
          }
        }

        function addResult(title: string, detail: string) {
          const li = document.createElement('li')
          li.textContent = `${title}: ${detail}`
          results.append(li)
        }

        async function prepare() {
          if (!current() || busy || planned || !selected.size) return
          const limit = selectionLimit()
          if (selected.size > limit) {
            status.textContent = t('limit', { count: limit })
            return
          }
          const operation = mode.value as CategoryOperation
          const target = operation === 'remove' ? undefined : categoryTitle(targetInput.value, true)
          if (operation !== 'remove' && (!target || target.key === source!.key)) {
            status.textContent = t('invalidTarget')
            return
          }
          results.replaceChildren()
          status.textContent = t('checking')
          busy = true
          render()
          try {
            if (target && !await existingCategory(ctx.api, target)) {
              if (current()) status.textContent = t('invalidTarget')
              return
            }
            const rows: PlannedEdit[] = []
            for (const member of selected.values()) {
              if (!current()) return
              try {
                const change = await previewMember(ctx.api, member, operation, source!, target, normalize, current)
                if (!current()) return
                if (change) {
                  rows.push(change)
                  addResult(member.title, `${change.before || '∅'} → ${change.after || '∅'}`)
                } else addResult(member.title, t('skipped'))
              } catch {
                if (current()) addResult(member.title, t('checkFailed'))
              }
            }
            if (!current()) return
            if (rows.length) {
              const summary = operation === 'remove' ? t('summaryRemove', { title: source!.text })
                : operation === 'move' ? t('summaryMove', { title: `${source!.text} → ${target!.text}` })
                : t('summaryAdd', { title: target!.text })
              planned = { rows, summary }
            }
            status.textContent = rows.length ? t('confirm', { count: rows.length }) : t('nothing')
          } catch {
            if (current()) status.textContent = t('loadFailed')
          } finally {
            busy = false
            render()
          }
        }

        async function submit() {
          if (!current() || busy || writing || !planned) return
          const limit = selectionLimit()
          if (planned.rows.length > limit) {
            status.textContent = t('limit', { count: limit })
            return
          }
          const { rows, summary } = planned
          const interval = prefs.get('editInterval')
          planned = undefined
          // Closing the modal stops the loop, but its final request must settle before reopening.
          writing = busy = true
          status.textContent = t('saving')
          results.replaceChildren()
          render()
          let confirmed = 0
          try {
            for (const row of rows) {
              if (confirmed && !await waitForEditInterval(interval, controller.signal)) return
              if (!current()) return
              try {
                await saveMember(ctx.api, row, viewer, summary)
              } catch {
                if (current()) status.textContent = t('stopped', { title: row.page.title, count: confirmed })
                return
              }
              if (!current()) return
              confirmed++
              selected.delete(row.page.pageid)
              addResult(row.page.title, t('saved'))
            }
            if (current()) status.textContent = t('done', { count: confirmed })
          } finally {
            writing = busy = false
            for (const [pageid, box] of boxes) box.checked = selected.has(pageid)
            render()
          }
        }
        await loadMore()
      },
    })
  },
}
