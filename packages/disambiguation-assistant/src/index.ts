import type { InPageEdit } from '@inpageedit/core'
import { createLinkIcon } from './icon.js'
import { applySelections, linkCandidates, plainLinks } from './links.js'
import { existingTargets, listBacklinks, loadSource, type Backlink, type Cursor } from './wiki.js'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import './style.css'

const id = 'disambiguation-assistant'
const maxLinks = 25
const contextRadius = 80

export default {
  name: id,
  inject: ['toolbox', 'quickEditUI'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define(id, { en, 'zh-hans': zhHans, 'zh-hant': zhHant }).then(() => true, () => false)
    const t = (key: keyof typeof en, params: { title?: string; count?: number } = {}) => ctx.$(`${id}.${key}`, params)
    const normalize = (raw: string) => {
      const text = raw.trim()
      if (!text || /[\x00-\x1f\x7f#<>[\]{}|]|%[\da-f]{2}|&(?:#|\w+;)/i.test(text) || text.startsWith(':')) return
      try {
        const title = ctx.wikiTitle.newTitle(text)
        if (title.getNamespaceId() === 0) return title.getPrefixedText()
      } catch { /* invalid title */ }
    }
    let enabled = true
    let opened = false
    ctx.effect(() => () => { enabled = false })
    ctx.toolbox.addButton({
      id, icon: createLinkIcon(), tooltip: () => t('title'),
      async onClick() {
        if (!await ready || !enabled || opened) return
        const { wikiTitle, url } = ctx.currentPage
        const initial = wikiTitle?.isSpecial('Whatlinkshere')
          ? url.searchParams.get('target') ?? wikiTitle.getMainText().split('/').slice(1).join('/')
          : wikiTitle?.getNamespaceId() === 0 ? wikiTitle.getPrefixedText() : ''
        const wrapper = document.createElement('div')
        wrapper.className = 'ipe-disambiguation-assistant'
        const searchForm = document.createElement('form')
        searchForm.className = 'ipe-disambiguation-assistant__search'
        const input = document.createElement('input')
        input.type = 'text'
        input.value = initial ?? ''
        input.setAttribute('aria-label', t('page'))
        input.placeholder = t('page')
        const queryButton = document.createElement('button')
        queryButton.type = 'submit'
        queryButton.className = 'ipe-modal-btn ipe-is-primary'
        queryButton.textContent = t('find')
        const status = document.createElement('div')
        status.className = 'ipe-alert ipe-disambiguation-assistant__status'
        status.setAttribute('role', 'status')
        status.hidden = true
        const setStatus = (text: string, tone: 'info' | 'warning' | 'error' = 'info') => {
          status.textContent = text
          status.classList.toggle('ipe-alert--warning', tone === 'warning')
          status.classList.toggle('ipe-alert--error', tone === 'error')
          status.hidden = !text
        }
        const panel = document.createElement('section')
        panel.hidden = true
        searchForm.append(input, queryButton)
        wrapper.append(searchForm, status, panel)
        const modal = ctx.modal.show({ title: t('title'), content: wrapper, center: true, sizeClass: 'medium' })
        opened = true
        let closed = false
        let busy = false
        let dab: Awaited<ReturnType<typeof loadSource>>
        let choices: string[] = []
        let pages: Backlink[] = []
        let cursor: Cursor | undefined
        const cursors = new Set<string>()
        const close = () => { closed = true; opened = false }
        modal.on(modal.Event.Close, close)
        modal.on(modal.Event.Destroy, close)
        const active = () => enabled && !closed

        const setBusy = (value: boolean) => {
          if (!active()) return
          busy = value
          for (const el of wrapper.querySelectorAll<HTMLInputElement | HTMLButtonElement>('input,button')) el.disabled = value
          for (const btn of modal.get$buttons().querySelectorAll('button')) btn.disabled = value
        }

        const renderBacklinks = () => {
          setStatus(
            pages.length && dab
              ? t(dab.isDisambiguation ? 'pick' : 'manualPick', { title: dab.title })
              : t('none'),
            pages.length && dab && !dab.isDisambiguation ? 'warning' : 'info',
          )
          const list = document.createElement('ul')
          list.className = 'ipe-disambiguation-assistant__backlinks'
          for (const page of pages) {
            const item = document.createElement('li')
            const label = document.createElement('button')
            label.type = 'button'
            label.className = 'ipe-modal-btn ipe-is-ghost ipe-is-small'
            label.textContent = page.title
            label.addEventListener('click', () => void review(page))
            item.append(label)
            list.append(item)
          }
          if (pages.length) {
            panel.replaceChildren(list)
            panel.hidden = false
          } else {
            panel.replaceChildren()
            panel.hidden = true
          }
          modal.setButtons(cursor ? [{ label: t('more'), method: () => void fetchBacklinks() }] : [])
        }

        async function fetchBacklinks() {
          if (!dab || busy || !active()) return
          setBusy(true)
          setStatus(t('loading'))
          try {
            const response = await listBacklinks(ctx.api, dab.pageid, cursor)
            if (!active()) return
            const known = new Set(pages.map(page => page.pageid))
            pages.push(...response.pages.filter(page => page.pageid !== dab?.pageid && !known.has(page.pageid)))
            cursor = response.cursor
            if (cursor && cursors.has(cursor.blcontinue)) cursor = undefined
            if (cursor) cursors.add(cursor.blcontinue)
            renderBacklinks()
          } catch {
            if (active()) setStatus(t('failed'), 'error')
          } finally { setBusy(false) }
        }

        searchForm.addEventListener('submit', async event => {
          event.preventDefault()
          if (!active() || busy) return
          const title = normalize(input.value)
          if (!title) { setStatus(t('invalid'), 'warning'); return }
          setBusy(true)
          setStatus(t('loading'))
          panel.replaceChildren()
          panel.hidden = true
          modal.setButtons([])
          dab = undefined
          pages = []
          cursor = undefined
          cursors.clear()
          try {
            const source = await loadSource(ctx.api, { title })
            if (!active()) return
            if (!source) { setStatus(t('invalid'), 'warning'); return }
            dab = source
            choices = linkCandidates(dab.text, dab.title, normalize)
          } catch {
            if (active()) setStatus(t('failed'), 'error')
          } finally { setBusy(false) }
          if (dab) await fetchBacklinks()
        })

        async function review(page: Backlink) {
          if (!dab || !active() || busy) return
          setBusy(true)
          setStatus(t('loading'))
          try {
            const source = await loadSource(ctx.api, { pageid: page.pageid })
            if (!active()) return
            if (!source || source.title !== page.title) { setStatus(t('changed'), 'warning'); return }
            const links = plainLinks(source.text).filter(link => normalize(link.target) === dab?.title)
            if (!links.length || links.length > maxLinks) {
              setStatus(t(links.length ? 'tooMany' : 'noDirect', { title: source.title, count: maxLinks }), 'warning')
              return
            }
            setStatus(t('review', { title: source.title }))
            const list = document.createElement('ol')
            const suggestions = document.createElement('datalist')
            suggestions.id = `${id}-${modal.modalId}`
            for (const choice of choices) {
              const option = document.createElement('option')
              option.value = choice
              suggestions.append(option)
            }
            const rows = links.map(link => {
              const row = document.createElement('li')
              const start = Math.max(0, link.start - contextRadius)
              const end = Math.min(source.text.length, link.end + contextRadius)
              const context = document.createElement('pre')
              context.className = 'ipe-disambiguation-assistant__context'
              const before = (start > 0 ? '…' : '') + source.text.slice(start, link.start)
              const match = document.createElement('mark')
              match.textContent = source.text.slice(link.start, link.end)
              const after = source.text.slice(link.end, end) + (end < source.text.length ? '…' : '')
              context.append(before, match, after)
              const field = document.createElement('input')
              field.type = 'text'
              field.className = 'ipe-disambiguation-assistant__target'
              field.placeholder = t('target')
              field.setAttribute('aria-label', t('target'))
              field.setAttribute('list', suggestions.id)
              row.append(context, field)
              list.append(row)
              return { link, field }
            })
            panel.replaceChildren(suggestions, list)
            panel.hidden = false
            modal.setButtons([
              {
                label: t('back'),
                method: () => {
                  if (!busy && active()) renderBacklinks()
                },
              },
              {
                label: t('draft'),
                className: 'ipe-is-primary',
                method: () => void handOff(),
              },
            ])
            async function handOff() {
              if (!source || !dab || busy || !active()) return
              const selections = []
              for (const { link, field } of rows) {
                if (!field.value.trim()) continue
                const target = normalize(field.value)
                if (!target || target === dab.title) { setStatus(t('badTarget'), 'warning'); return }
                selections.push({ link, target })
              }
              if (!selections.length) { setStatus(t('choose'), 'warning'); return }
              setBusy(true)
              try {
                const titles = selections.map(row => row.target)
                const valid = await existingTargets(ctx.api, titles)
                if (!active()) return
                if (!valid || titles.some(title => !valid.has(title))) { setStatus(t('badTarget'), 'warning'); return }
                const view = await ctx.quickEditUI.open({ pageId: source.pageid })
                if (!active()) return
                if (!view || view.session.revision?.id !== source.revid ||
                    view.session.originalText !== source.text || view.getText() !== source.text) {
                  setStatus(t('changed'), 'warning')
                  return
                }
                view.setText(applySelections(source.text, selections))
                if (view.getSummary() === view.session.defaults.summary) view.setSummary(t('summary', { title: dab.title }))
                modal.close()
                view.activateTab('diff')
              } catch {
                if (active()) setStatus(t('failed'))
              } finally { setBusy(false) }
            }
          } catch {
            if (active()) setStatus(t('failed'), 'error')
          } finally { setBusy(false) }
        }
      },
    })
  },
}
