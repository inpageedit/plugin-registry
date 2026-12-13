import type { InPageEdit } from '@inpageedit/core'
import { createHeartIcon } from './icon.js'
import en from './locales/en.json'
import ja from './locales/ja.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import './style.css'

const namespace = 'quick-thank'
const limit = 10
type Revision = {
  revid: number
  parentid?: number
  user?: string
  userid?: number
  comment?: string
  timestamp?: string
}

export default {
  name: namespace,
  inject: ['toolbox', 'currentPage', 'quickDiffUI', 'wiki', 'api', 'modal', 'i18n'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define(namespace, { en, ja, 'zh-hans': zhHans, 'zh-hant': zhHant })
      .then(() => true, () => false)
    const t = (key: keyof typeof en, values: { count?: number; revision?: number } = {}) =>
      ctx.$(`${namespace}.${key}`, values)
    const thanked = new Set<string>()
    const pending = new Set<string>()
    let active = true
    let opened = false
    ctx.effect(() => () => { active = false })
    ctx.toolbox.addButton({
      id: namespace,
      icon: createHeartIcon(),
      tooltip: () => t('title'),
      async onClick() {
        if (!await ready || !active || opened) return
        const { id: viewerId, name: viewerName } = ctx.wiki.userInfo
        if (!viewerId || !viewerName) {
          ctx.modal.notify('info', { title: t('forbidden'), closeAfter: 3000 })
          return
        }
        const form = document.createElement('form')
        form.style.cssText = 'display:flex;flex-direction:column;gap:1rem'
        const searchRow = document.createElement('div')
        searchRow.style.cssText = 'display:flex;gap:8px;align-items:center'
        const input = document.createElement('input')
        input.required = true
        input.style.flex = '1'
        input.setAttribute('aria-label', t('page'))
        input.placeholder = t('page')
        input.value = ctx.currentPage.wikiTitle?.getPrefixedText() || ''
        const query = document.createElement('button')
        query.type = 'submit'
        query.className = 'ipe-modal-btn ipe-is-primary'
        query.textContent = t('query')
        searchRow.append(input, query)
        const status = document.createElement('p')
        status.setAttribute('role', 'status')
        status.style.margin = '0'
        status.hidden = true
        const setStatus = (text: string) => {
          status.textContent = text
          status.hidden = !text
        }
        const confirmHint = document.createElement('p')
        confirmHint.style.margin = '0'
        confirmHint.hidden = true
        const list = document.createElement('ul')
        list.style.cssText = 'margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px;max-height:45vh;overflow:auto'
        list.hidden = true
        form.append(searchRow, status, confirmHint, list)
        const modal = ctx.modal.show({ title: t('title'), content: form, center: true, sizeClass: 'smallToMedium' })
        opened = true
        let closed = false
        let busy = false
        let footerKey: 'confirm' | 'all' | 'empty' | undefined
        let confirmRows: Revision[] | undefined
        let revisions: Revision[] = []
        const close = () => {
          if (closed) return
          closed = true
          opened = false
        }
        modal.on(modal.Event.Close, close)
        modal.on(modal.Event.Destroy, close)

        const current = () => active && !closed && ctx.wiki.userInfo.id === viewerId &&
          ctx.wiki.userInfo.name === viewerName
        const key = (revision: Revision) => `${viewerId}:${revision.revid}`
        const eligible = (rev: Revision) => !!rev.user && !!rev.userid &&
          rev.userid !== viewerId && rev.user !== viewerName && !thanked.has(key(rev))
        const button = (label: string, action: () => void, className: string, disabled = false) => {
          const element = document.createElement('button')
          element.type = 'button'
          element.className = className
          element.textContent = label
          element.disabled = disabled
          element.addEventListener('click', action)
          return element
        }
        const render = () => {
          if (!current()) return
          query.disabled = input.disabled = busy || !!confirmRows
          list.replaceChildren()
          for (const rev of revisions) {
            const row = document.createElement('li')
            row.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap'
            const text = document.createElement('span')
            text.style.cssText = 'flex:1;min-width:0;overflow-wrap:anywhere'
            text.textContent = [`#${rev.revid}`, rev.user, rev.comment].filter(Boolean).join(' · ')
            text.title = rev.timestamp || ''
            row.append(text)
            if (rev.parentid) {
              row.append(button(t('diff'), () => {
                if (current()) ctx.quickDiffUI.open({ fromrev: rev.parentid, torev: rev.revid })
              }, 'ipe-modal-btn ipe-is-small'))
            }
            if (thanked.has(key(rev))) {
              const done = document.createElement('span')
              done.style.cssText = 'color:var(--ipe-color-muted);font-size:13px'
              done.textContent = t('done')
              row.append(done)
            } else if (eligible(rev)) {
              row.append(button(t('thank'), () => void send([rev]), 'ipe-modal-btn ipe-is-small ipe-is-primary', busy || !!confirmRows))
            }
            list.append(row)
          }
          list.hidden = !revisions.length
          if (confirmRows) {
            confirmHint.textContent = t('confirm', { count: confirmRows.length })
            confirmHint.hidden = false
          } else {
            confirmHint.textContent = ''
            confirmHint.hidden = true
          }
          const nextFooterKey = confirmRows ? 'confirm' : revisions.some(eligible) ? 'all' : 'empty'
          if (footerKey !== nextFooterKey) {
            footerKey = nextFooterKey
            modal.setButtons(nextFooterKey === 'confirm'
              ? [
                  { label: t('cancel'), method: () => { confirmRows = undefined; render() } },
                  { label: t('send'), className: 'ipe-is-primary', method: () => { if (confirmRows) void send(confirmRows) } },
                ]
              : nextFooterKey === 'all'
                ? [{
                    label: t('all'),
                    className: 'ipe-is-primary',
                    method: () => {
                      if (!current() || busy) return
                      const candidates = revisions.filter(eligible)
                      if (!candidates.length) return
                      confirmRows = candidates
                      render()
                    },
                  }]
                : [])
          }
          for (const btn of modal.get$buttons().querySelectorAll('button')) {
            btn.disabled = busy
          }
        }

        async function send(rows: Revision[]) {
          if (busy || !current()) return
          busy = true
          confirmRows = undefined
          setStatus(t('loading'))
          render()
          let confirmed = 0
          try {
            for (const revision of rows) {
              if (!current()) break
              const id = key(revision)
              if (!eligible(revision) || pending.has(id)) continue
              pending.add(id)
              try {
                const { data } = await ctx.api.postWithToken<{ result?: { success?: number } }>('csrf', {
                  action: 'thank',
                  rev: revision.revid,
                  source: 'diff',
                  assert: 'user',
                  assertuser: viewerName,
                }, { shouldRetry: () => false })
                if (data?.result?.success !== 1) throw new Error('Missing Thanks result')
                thanked.add(id)
                confirmed++
              } catch {
                // Stop at an unconfirmed send, without exposing a server error or replaying it.
                if (current()) {
                  setStatus(rows.length > 1
                    ? t('batchStopped', { count: confirmed, revision: revision.revid })
                    : t('failed'))
                }
                return
              } finally {
                pending.delete(id)
              }
            }
            if (current()) setStatus('')
          } finally {
            busy = false
            render()
          }
        }

        async function load() {
          const title = input.value.trim()
          if (busy || confirmRows || !current() || !title) return
          let validTitle = false
          if (!title.includes('|')) {
            try {
              validTitle = ctx.wikiTitle.newTitle(title).getNamespaceId() >= 0
            } catch { /* invalid title */ }
          }
          if (!validTitle) {
            revisions = []
            setStatus(t('invalidTitle'))
            render()
            return
          }
          busy = true
          revisions = []
          setStatus(t('loading'))
          render()
          try {
            const { data } = await ctx.api.get<{ query?: { pages?: { revisions?: Revision[] }[] } }>({
              action: 'query', prop: 'revisions', titles: title,
              rvprop: 'ids|user|userid|comment|timestamp', rvlimit: limit, formatversion: 2,
            })
            if (!current()) return
            const unique = new Map<number, Revision>()
            for (const rev of data?.query?.pages?.[0]?.revisions?.slice(0, limit) ?? []) {
              if (Number.isSafeInteger(rev.revid) && rev.revid > 0) unique.set(rev.revid, rev)
            }
            revisions = [...unique.values()]
            setStatus(revisions.some(eligible) ? '' : t('empty'))
          } catch {
            if (current()) setStatus(t('failed'))
          } finally {
            busy = false
            render()
          }
        }

        input.addEventListener('input', () => {
          revisions = []
          setStatus('')
          render()
        })
        form.addEventListener('submit', (event) => {
          event.preventDefault()
          void load()
        })
        if (input.value) void load()
      },
    })
  },
}
