import type { InPageEdit } from '@inpageedit/core'
import { createFolderIcon } from './icon.js'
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
    const t = (key: keyof typeof en, params: { count?: number; total?: number; title?: string } = {}) => ctx.$(`${id}.${key}`, params)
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
    let modalSeq = 0
    let dialog: AbortController | undefined
    ctx.effect(() => () => {
      active = false
      dialog?.abort()
    })
    ctx.toolbox.addButton({
      id, icon: createFolderIcon(), tooltip: () => t('title'),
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
        const fieldId = `${id}-${++modalSeq}`
        const wrapper = document.createElement('div')
        wrapper.className = 'ipe-quick-batch-categories'
        const controls = document.createElement('div')
        controls.className = 'ipe-quick-batch-categories__controls'
        const mode = document.createElement('select')
        mode.setAttribute('aria-label', t('operation'))
        for (const op of operations) mode.add(new Option(t(op), op))
        const targetInput = document.createElement('input')
        targetInput.type = 'text'
        targetInput.placeholder = t('target')
        targetInput.setAttribute('aria-label', t('target'))
        controls.append(mode, targetInput)
        const note = document.createElement('div')
        note.className = 'ipe-input-box__help'
        note.textContent = t('hint', { count: selectionLimit(), title: source.text })
        const status = document.createElement('p')
        status.className = 'ipe-quick-batch-categories__status'
        status.setAttribute('role', 'status')
        status.setAttribute('aria-live', 'polite')
        status.hidden = true
        const setStatus = (text: string) => {
          status.textContent = text
          status.hidden = !text
        }
        const membersList = document.createElement('ul')
        membersList.className = 'ipe-quick-batch-categories__members'
        membersList.hidden = true
        const results = document.createElement('ul')
        results.className = 'ipe-quick-batch-categories__results'
        results.hidden = true
        wrapper.append(note, controls, status, membersList, results)
        const modal = ctx.modal.show({ title: t('title'), content: wrapper, center: true, sizeClass: 'smallToMedium' })
        opened = true
        const controller = dialog = new AbortController()
        let work: AbortController | undefined
        controller.signal.addEventListener('abort', () => work?.abort(), { once: true })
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
        const removed = new Set<number>()
        let cursor: { continue: string; cmcontinue: string } | undefined
        let exhausted = false
        let busy = false
        let footerKey: string | undefined
        let planned: { rows: PlannedEdit[]; summary: string; operation: CategoryOperation } | undefined
        mode.addEventListener('change', render)

        function render() {
          if (!current()) return
          const reviewing = !!planned
          const locked = busy || reviewing
          mode.disabled = targetInput.disabled = locked
          targetInput.hidden = mode.value === 'remove'
          membersList.hidden = reviewing || !membersList.childElementCount
          results.hidden = !results.childElementCount
          for (const check of membersList.querySelectorAll<HTMLInputElement>('input')) check.disabled = locked
          for (const label of membersList.querySelectorAll<HTMLLabelElement>('label.ipe-checkbox')) {
            label.classList.toggle('ipe-is-disabled', locked)
          }
          const nextFooterKey = `${reviewing ? 1 : 0}:${exhausted ? 1 : 0}:${work ? 1 : 0}`
          if (footerKey !== nextFooterKey) {
            footerKey = nextFooterKey
            const buttons = []
            if (reviewing) {
              buttons.push(
                {
                  id: `${fieldId}-cancel`,
                  label: t('cancel'),
                  method: () => {
                    planned = undefined
                    results.replaceChildren()
                    setStatus('')
                    render()
                  },
                },
                { id: `${fieldId}-apply`, label: t('apply'), className: 'ipe-is-primary', method: () => void submit() },
              )
            } else {
              if (!exhausted) buttons.push({ id: `${fieldId}-load`, label: t('more'), method: () => void loadMore() })
              buttons.push({ id: `${fieldId}-preview`, label: t('preview'), className: 'ipe-is-primary', method: () => void prepare() })
            }
            if (work) {
              buttons.push({
                id: `${fieldId}-stop`,
                label: t('stop'),
                className: 'ipe-is-danger',
                method: () => {
                  if (!work || work.signal.aborted) return
                  work.abort()
                  setStatus(t('stopping'))
                  render()
                },
              })
            }
            modal.setButtons(buttons)
          }
          for (const btn of modal.get$buttons().querySelectorAll('button')) {
            if (btn.id === `${fieldId}-stop`) btn.disabled = !!work?.signal.aborted
            else if (btn.id === `${fieldId}-preview`) btn.disabled = busy || !selected.size
            else btn.disabled = busy
          }
        }

        async function loadMore() {
          if (!current() || busy || exhausted || planned) return
          busy = true
          setStatus(t('loading'))
          render()
          try {
            const response = await listMembers(ctx.api, source!, cursor)
            if (!current()) return
            for (const member of response.members) {
              if (!member.pageid || !member.title || boxes.has(member.pageid) || removed.has(member.pageid)) continue
              const li = document.createElement('li')
              const label = document.createElement('label')
              label.className = 'ipe-checkbox'
              const checkbox = document.createElement('input')
              checkbox.type = 'checkbox'
              boxes.set(member.pageid, checkbox)
              checkbox.addEventListener('change', () => {
                const limit = selectionLimit()
                if (checkbox.checked && selected.size >= limit) {
                  checkbox.checked = false
                  setStatus(t('limit', { count: limit }))
                  return
                }
                if (checkbox.checked) selected.set(member.pageid, member)
                else selected.delete(member.pageid)
                setStatus(t('selected', { count: selected.size }))
                render()
              })
              const text = document.createElement('span')
              text.textContent = member.title
              label.append(checkbox, text)
              li.append(label)
              membersList.append(li)
            }
            cursor = response.cursor
            exhausted = !cursor || cursors.has(cursor.cmcontinue)
            if (cursor) cursors.add(cursor.cmcontinue)
            setStatus(boxes.size ? t('selected', { count: selected.size }) : t('empty'))
          } catch {
            if (current()) setStatus(t('loadFailed'))
          } finally {
            busy = false
            render()
          }
        }

        function addResult(title: string, detail: string) {
          const li = document.createElement('li')
          li.textContent = `${title}: ${detail}`
          results.append(li)
          results.hidden = false
        }

        async function prepare() {
          if (!current() || busy || planned || !selected.size) return
          const limit = selectionLimit()
          if (selected.size > limit) {
            setStatus(t('limit', { count: limit }))
            return
          }
          const operation = mode.value as CategoryOperation
          const target = operation === 'remove' ? undefined : categoryTitle(targetInput.value, true)
          if (operation !== 'remove' && (!target || target.key === source!.key)) {
            setStatus(t('invalidTarget'))
            return
          }
          results.replaceChildren()
          const job = work = new AbortController()
          const running = () => current() && !job.signal.aborted
          const total = selected.size
          let checked = 0
          setStatus(t('checking', { count: checked, total }))
          busy = true
          render()
          try {
            if (target && !await existingCategory(ctx.api, target)) {
              if (running()) setStatus(t('invalidTarget'))
              return
            }
            const rows: PlannedEdit[] = []
            for (const member of selected.values()) {
              if (!running()) return
              try {
                const change = await previewMember(ctx.api, member, operation, source!, target, normalize, running)
                if (!running()) return
                if (change) {
                  rows.push(change)
                  addResult(member.title, `${change.before || '∅'} → ${change.after || '∅'}`)
                } else addResult(member.title, t('skipped'))
              } catch {
                if (!running()) return
                addResult(member.title, t('checkFailed'))
              }
              setStatus(t('checking', { count: ++checked, total }))
            }
            if (!running()) return
            if (rows.length) {
              const summary = operation === 'remove' ? t('summaryRemove', { title: source!.text })
                : operation === 'move' ? t('summaryMove', { title: `${source!.text} → ${target!.text}` })
                : t('summaryAdd', { title: target!.text })
              planned = { rows, summary, operation }
            }
            setStatus(rows.length ? t('confirm', { count: rows.length }) : t('nothing'))
          } catch {
            if (running()) setStatus(t('loadFailed'))
          } finally {
            if (current() && job.signal.aborted) {
              results.replaceChildren()
              setStatus(t('previewStopped'))
            }
            work = undefined
            busy = false
            render()
          }
        }

        async function submit() {
          if (!current() || busy || writing || !planned) return
          const limit = selectionLimit()
          if (planned.rows.length > limit) {
            setStatus(t('limit', { count: limit }))
            return
          }
          const { rows, summary, operation } = planned
          const interval = prefs.get('editInterval')
          planned = undefined
          // Closing stops new work; every started request must settle before reopening.
          writing = busy = true
          const job = work = new AbortController()
          const total = rows.length
          let confirmed = 0
          let failed = false
          setStatus(t('saving', { count: confirmed, total }))
          results.replaceChildren()
          render()

          try {
            for (const row of rows) {
              if (confirmed && !await waitForEditInterval(interval, job.signal)) break
              if (!current() || job.signal.aborted) break
              try {
                await saveMember(ctx.api, row, viewer, summary)
              } catch {
                failed = true
                if (current()) addResult(row.page.title, t('unconfirmed'))
                break
              }
              confirmed++
              if (!current()) break
              const { pageid, title } = row.page
              selected.delete(pageid)
              if (operation !== 'add') {
                removed.add(pageid)
                boxes.get(pageid)?.closest('li')?.remove()
                boxes.delete(pageid)
              }
              addResult(title, t('saved'))
              if (!job.signal.aborted) setStatus(t('saving', { count: confirmed, total }))
            }
            const outcome = failed
              ? t('stopped', { count: confirmed })
              : confirmed === total
                ? t('done', { count: confirmed })
                : t('saveStopped', { count: confirmed, total })
            if (current()) setStatus(outcome)
            else if (active && controller.signal.aborted && ctx.wiki.userInfo.id === viewerId && ctx.wiki.userInfo.name === viewer) {
              ctx.modal.notify(failed ? 'warning' : 'info', { title: outcome, closeAfter: 5000 })
            }
          } finally {
            work = undefined
            writing = busy = false
            if (current()) {
              for (const [pageid, box] of boxes) box.checked = selected.has(pageid)
              render()
            }
          }
        }
        await loadMore()
      },
    })
  },
}
