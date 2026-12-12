import type { InPageEdit } from '@inpageedit/core'

type Api = Pick<InPageEdit['api'], 'get'>
export type Cursor = { continue: string; blcontinue: string }
export interface Backlink { pageid: number; title: string }
interface WikiPage {
  pageid: number
  title: string
  ns: number
  missing?: boolean
  redirect?: boolean
  pageprops?: Record<string, unknown>
  revisions?: Array<{ revid: number; slots?: { main?: { contentmodel?: string; content?: string } } }>
}

export async function loadSource(api: Api, query: { title: string } | { pageid: number }) {
  const { data } = await api.get<{ query?: { pages?: WikiPage[] } }>({
    action: 'query', prop: 'info|pageprops|revisions', ppprop: 'disambiguation', rvslots: 'main', rvprop: 'ids|content|contentmodel',
    formatversion: 2, ...('title' in query ? { titles: query.title } : { pageids: query.pageid }),
  })
  const page = data?.query?.pages?.[0]
  const rev = page?.revisions?.[0]
  const slot = rev?.slots?.main
  if (!page?.pageid || page.ns !== 0 || page.redirect || !rev?.revid ||
      slot?.contentmodel !== 'wikitext' || typeof slot.content !== 'string') return
  return { pageid: page.pageid, title: page.title, revid: rev.revid, text: slot.content,
    isDisambiguation: Object.prototype.hasOwnProperty.call(page.pageprops ?? {}, 'disambiguation') }
}

export async function listBacklinks(api: Api, pageid: number, cursor?: Cursor) {
  const { data } = await api.get<{ query?: { backlinks?: Backlink[] }; continue?: Cursor }>({
    action: 'query', list: 'backlinks', blpageid: pageid, bllimit: 25, blnamespace: 0,
    blfilterredir: 'nonredirects', formatversion: 2, ...cursor,
  })
  if (!Array.isArray(data?.query?.backlinks)) throw new Error('Missing backlinks')
  return { pages: data.query.backlinks, cursor: data.continue }
}

export async function existingTargets(api: Api, titles: string[]): Promise<Set<string> | undefined> {
  const { data } = await api.get<{ query?: { pages?: WikiPage[]; normalized?: Array<{ from: string; to: string }> } }>({
    action: 'query', prop: 'info|pageprops', ppprop: 'disambiguation', titles: [...new Set(titles)], formatversion: 2,
  })
  if (!Array.isArray(data?.query?.pages)) return
  const names = new Set(data.query.pages.filter(page => page.pageid && page.ns === 0 && !page.redirect &&
    !Object.prototype.hasOwnProperty.call(page.pageprops ?? {}, 'disambiguation')).map(page => page.title))
  for (const { from, to } of data.query.normalized ?? []) {
    if (names.has(to)) names.add(from)
  }
  return names
}
