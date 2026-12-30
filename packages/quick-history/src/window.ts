import type { InPageEdit } from '@inpageedit/core'
import { createSlots, el, onPlainClick, plainText, textLink } from './dom.js'
import {
  HistoryError,
  HistoryReader,
  tagLabel,
  type ApiHistory,
  type HistoryRow,
} from './history.js'
import type { QuickHistoryOpenOptions } from './index.js'
import type en from './locales/en.json'

type Translate = (key: keyof typeof en, params?: Record<string, unknown>) => string

const PAGE_SIZE = 20

function dateFormat(language: string) {
  const options = { dateStyle: 'medium', timeStyle: 'short' } as const
  try {
    return new Intl.DateTimeFormat(language, options)
  } catch {
    // Language packs may use codes Intl does not accept
    return new Intl.DateTimeFormat(undefined, options)
  }
}

export function createHistoryWindow(ctx: InPageEdit, $: Translate) {
  /** Names of the change tags seen so far; empty for tags the wiki hides */
  const tagNames = new Map<string, string>()

  const request = async (title: string, rvcontinue?: string) => {
    const { data } = await ctx.api.get<ApiHistory>({
      action: 'query',
      formatversion: 2,
      prop: 'revisions',
      titles: title,
      // `sha1` is not shown: it is how the API tells that a revision's content is hidden
      rvprop: 'ids|timestamp|flags|parsedcomment|user|size|tags|sha1',
      rvlimit: PAGE_SIZE,
      ...(rvcontinue && { rvcontinue }),
    })
    return data
  }

  /** Look up the names of tags not seen before; `list=tags` could only return the whole wiki's */
  const loadTagNames = async (tags: string[]) => {
    const unknown = [...new Set(tags)].filter((tag) => !tagNames.has(tag))
    if (!unknown.length) return
    const { data } = await ctx.api.get({
      action: 'query',
      formatversion: 2,
      meta: 'allmessages',
      ammessages: unknown.map((tag) => `tag-${tag}`).join('|'),
      amenableparser: true,
    })
    const messages: { name: string; content?: string; missing?: boolean }[] =
      data.query?.allmessages ?? []
    for (const tag of unknown) {
      const message = messages.find(({ name }) => name === `tag-${tag}`)
      tagNames.set(tag, tagLabel(tag, message))
    }
  }

  // The links below go to MediaWiki's own pages. The matching IPE feature takes over a click if it
  // is on at that moment, so switching one needs no redraw.

  const createEditLink = (title: string, revision: number, date: string) => {
    const link = textLink(
      ctx.getUrl(title, { action: 'edit', oldid: revision }),
      $('edit'),
      'ipe-modal-btn ipe-is-small ipe-quick-history__edit'
    )
    link.setAttribute('aria-label', $('editRevision', { time: date }))
    onPlainClick(link, () => {
      const quickEditUI = ctx.get('quickEditUI')
      void quickEditUI?.open({ revision })
      return !!quickEditUI
    })
    return link
  }

  const createDiffLink = (fromrev: number, torev: number, text: string, className = '') => {
    const link = textLink(ctx.getUrl('', { oldid: fromrev, diff: torev }), text, className)
    onPlainClick(link, () => {
      const quickDiffUI = ctx.get('quickDiffUI')
      void quickDiffUI?.open({ fromrev, torev })
      return !!quickDiffUI
    })
    return link
  }

  return (options: QuickHistoryOpenOptions) => {
    const { title } = options
    const modal = ctx.modal.show({
      title: $('titleOf', { page: title }),
      sizeClass: 'medium',
      narrowFullscreen: true,
    })
    const reader = new HistoryReader((rvcontinue) => request(title, rvcontinue))
    const time = dateFormat(ctx.i18n.language)
    const rows: HistoryRow[] = []
    /** Checked revisions in the order they were checked, two at most */
    let picked: number[] = []
    const checkboxes = new Map<number, HTMLInputElement>()
    const tagChips: { tag: string; chip: HTMLElement }[] = []

    const list = el('ol', 'ipe-quick-history__list')
    const status = el('p', 'ipe-quick-history__status')
    const more = el('button', 'ipe-modal-btn ipe-quick-history__more')
    more.type = 'button'
    more.addEventListener('click', () => void load())
    const slots = createSlots('ipe-quick-history', ['notices', 'footer'])
    const root = el('section', 'ipe-quick-history', slots.notices, list, status, more, slots.footer)
    modal.setContent(root)

    const showPicked = () => {
      for (const [revid, checkbox] of checkboxes) {
        checkbox.checked = picked.includes(revid)
        checkbox.closest('li')!.classList.toggle('ipe-is-picked', checkbox.checked)
      }
      // With a single revision there is nothing to compare
      list.classList.toggle('ipe-is-single', rows.length < 2)
      if (rows.length < 2) return

      modal.setButtons([{ label: $('compare'), className: 'ipe-is-primary' }])
      const button = modal.get$buttons().querySelector('button')!
      button.disabled = true
      // The list runs from new to old
      const [torev, fromrev] = rows.map((row) => row.revid).filter((id) => picked.includes(id))
      if (torev !== undefined && fromrev !== undefined) {
        button.replaceWith(
          createDiffLink(fromrev, torev, $('compare'), 'ipe-modal-btn ipe-is-primary')
        )
      }
    }

    const renderUser = ({ user, userhidden, anon, temp }: HistoryRow) => {
      if (!user) return el('span', 'ipe-quick-history__hidden', $('userHidden'))
      const page = anon || temp ? `Special:Contributions/${user}` : `User:${user}`
      const link = textLink(ctx.getUrl(page), user)
      if (userhidden) {
        link.className = 'ipe-quick-history__hidden'
        link.title = $('userHidden')
      }
      return link
    }

    /** "(cur | prev)" as on MediaWiki's history page: plain text where there is nothing to compare */
    const renderDiffs = ({ revid, readable, previous }: HistoryRow) => {
      const latest = rows[0]!
      const cur =
        readable && latest.readable && latest.revid !== revid
          ? createDiffLink(revid, latest.revid, $('cur'))
          : el('span', '', $('cur'))
      const prev =
        readable && previous
          ? createDiffLink(previous, revid, $('prev'))
          : el('span', '', $('prev'))
      cur.title = $('curTitle')
      prev.title = $('prevTitle')
      return el('span', 'ipe-quick-history__diffs', '(', cur, ' | ', prev, ')')
    }

    const renderSize = (size: number, delta?: number) => {
      const text = $('bytes', { size: size.toLocaleString() })
      const element = el('span', 'ipe-quick-history__size', text)
      if (delta !== undefined) {
        const [sign, className] =
          delta > 0 ? ['+', 'ipe-is-added'] : delta < 0 ? ['−', 'ipe-is-removed'] : ['±', '']
        element.append(' ', el('span', className, sign + Math.abs(delta).toLocaleString()))
      }
      return element
    }

    const renderSummary = ({ parsedcomment, commenthidden }: HistoryRow) => {
      const text = plainText(parsedcomment ?? '')
      const summary = el('p', 'ipe-quick-history__summary', text)
      if (commenthidden) {
        summary.classList.add('ipe-quick-history__hidden')
        if (text) summary.title = $('summaryHidden')
        else summary.textContent = $('summaryHidden')
      } else if (!text) {
        summary.classList.add('ipe-is-empty')
        summary.textContent = $('noSummary')
      }
      return summary
    }

    const renderRow = (row: HistoryRow) => {
      const { revid, readable } = row
      const date = row.timestamp ? time.format(new Date(row.timestamp)) : `#${revid}`

      const checkbox = el('input')
      checkbox.type = 'checkbox'
      checkbox.disabled = !readable
      checkbox.setAttribute('aria-label', $('select', { time: date }))
      checkbox.addEventListener('change', () => {
        picked = checkbox.checked
          ? [...picked, revid].slice(-2)
          : picked.filter((id) => id !== revid)
        showPicked()
      })
      checkboxes.set(revid, checkbox)

      const facts = el(
        'div',
        'ipe-quick-history__facts',
        renderDiffs(row),
        readable
          ? textLink(ctx.getUrl(title, { oldid: revid }), date)
          : el('span', 'ipe-quick-history__hidden', date),
        renderUser(row)
      )
      if (row.minor) {
        const minor = el('abbr', 'ipe-quick-history__minor', $('minor'))
        minor.title = $('minorTitle')
        facts.append(minor)
      }
      if (row.size !== undefined) facts.append(renderSize(row.size, row.delta))
      for (const tag of row.tags ?? []) {
        const chip = el('span', 'ipe-quick-history__tag')
        chip.hidden = true
        tagChips.push({ tag, chip })
        facts.append(chip)
      }
      if (!readable) facts.append(el('span', 'ipe-quick-history__tag', $('textHidden')))

      const item = el(
        'li',
        '',
        el('label', 'ipe-quick-history__pick', checkbox),
        el('div', 'ipe-quick-history__main', facts, renderSummary(row))
      )
      if (readable) item.append(createEditLink(title, revid, date))
      return item
    }

    const showTagNames = () => {
      for (const { tag, chip } of tagChips) {
        chip.textContent = tagNames.get(tag) ?? tag
        chip.hidden = !chip.textContent
      }
    }

    const setStatus = (text: string, isError = false) => {
      status.setAttribute('role', isError ? 'alert' : 'status')
      status.classList.toggle('ipe-is-error', isError)
      status.textContent = text
      status.hidden = !text
    }

    const load = async () => {
      const first = !rows.length
      setStatus($('loading'))
      more.hidden = true
      try {
        const batch = await reader.next()
        if (modal.isDestroyed) return
        rows.push(...batch)
        list.append(...batch.map(renderRow))
        // As on MediaWiki's history page: the latest change is one click away
        if (first && rows.length > 1) {
          const readable = rows.filter((row) => row.readable)
          picked = readable.slice(0, 2).map((row) => row.revid)
        }
        showPicked()
        setStatus(rows.length === 1 && !reader.hasMore ? $('single') : '')
        more.textContent = $('loadMore')
        more.hidden = !reader.hasMore
        void loadTagNames(batch.flatMap((row) => row.tags ?? []))
          .catch((error) => ctx.logger('quick-history').warn('Failed to load tag names', error))
          .then(showTagNames)
      } catch (error) {
        if (modal.isDestroyed) return
        if (error instanceof HistoryError) return setStatus($(error.reason, { page: title }), true)
        ctx.logger('quick-history').warn(error)
        const message = error instanceof Error ? error.message : String(error)
        setStatus($('failed', { message }), true)
        more.textContent = ctx.$('std.retry')
        more.hidden = false
      }
    }
    void load()
    ctx.emit('quick-history/opened', { options, modal, root, slots })
  }
}
