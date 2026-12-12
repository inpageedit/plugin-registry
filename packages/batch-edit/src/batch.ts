import type { InPageEdit } from '@inpageedit/core'

type Api = Pick<InPageEdit['api'], 'get' | 'postWithToken'>
export type NormalizeTitle = (title: string) => string | undefined

export function readTitles(input: string, normalize: NormalizeTitle) {
  const titles = new Set<string>()
  for (const line of input.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const title = normalize(trimmed)
    if (!title) return { invalid: trimmed, titles: [] }
    titles.add(title)
  }
  return { titles: [...titles] }
}

interface EditLocation {
  start: number
  end: number
}

export interface Replacement {
  after: string
  matches: EditLocation[]
}

/** Replace literal, non-overlapping, case-sensitive occurrences; replacement tokens are also literal. */
export function literalReplace(before: string, find: string, replace: string): Replacement | undefined {
  if (!find || find === replace) return
  const matches: EditLocation[] = []
  const chunks: string[] = []
  let cursor = 0
  let length = before.length
  for (;;) {
    const start = before.indexOf(find, cursor)
    if (start === -1) break
    length += replace.length - find.length
    if (matches.length >= 5000 || length > 2_000_000) throw new Error('Replacement too large')
    const end = start + find.length
    chunks.push(before.slice(cursor, start), replace)
    matches.push({ start, end })
    cursor = end
  }
  if (!matches.length) return
  chunks.push(before.slice(cursor))
  return { after: chunks.join(''), matches }
}

interface Article {
  ns: number
  pageid?: number
  title: string
  redirect?: boolean
  actions?: { edit?: boolean }
  revisions?: Array<{ revid: number; slots?: { main?: { contentmodel?: string; content?: string } } }>
}

export interface ReviewedEdit {
  title: string
  pageid: number
  revid: number
  begunAt: string
  before: string
  replacement: Replacement
}

export async function reviewArticle(api: Api, title: string, find: string, replace: string): Promise<ReviewedEdit | undefined> {
  const { data } = await api.get<{ curtimestamp?: string; query?: { pages?: Article[] } }>({
    action: 'query', prop: 'info|revisions', titles: title, intestactions: 'edit', intestactionsdetail: 'boolean',
    rvslots: 'main', rvprop: 'ids|content|contentmodel', curtimestamp: true, formatversion: 2,
  })
  const page = data?.query?.pages?.[0]
  const rev = page?.revisions?.[0]
  const slot = rev?.slots?.main
  if (!page?.pageid || page.ns !== 0 || page.redirect || page.actions?.edit !== true ||
      !rev?.revid || !data?.curtimestamp || slot?.contentmodel !== 'wikitext' || typeof slot.content !== 'string') return
  const replacement = literalReplace(slot.content, find, replace)
  if (!replacement) return
  return { title: page.title, pageid: page.pageid, revid: rev.revid, begunAt: data.curtimestamp,
    before: slot.content, replacement }
}

export async function saveArticle(api: Api, edit: ReviewedEdit, viewer: string, summary: string): Promise<void> {
  const { data } = await api.postWithToken<{ edit?: { result?: string; pageid?: number } }>('csrf', {
    action: 'edit', pageid: edit.pageid, baserevid: edit.revid, starttimestamp: edit.begunAt, text: edit.replacement.after,
    summary, nocreate: true, watchlist: 'nochange', assert: 'user', assertuser: viewer,
  }, { shouldRetry: () => false })
  if (data?.edit?.result !== 'Success' || data.edit.pageid !== edit.pageid) throw new Error('Edit not confirmed')
}

export function waitBetweenEdits(seconds: number, signal: AbortSignal): Promise<boolean> {
  if (signal.aborted || !seconds) return Promise.resolve(!signal.aborted)
  return new Promise(resolve => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', cancel)
      resolve(true)
    }, seconds * 1000)
    function cancel() {
      clearTimeout(timer)
      resolve(false)
    }
    signal.addEventListener('abort', cancel, { once: true })
  })
}
