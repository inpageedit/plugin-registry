import type { InPageEdit } from '@inpageedit/core'
import { expectedCategories, planCategoryPatch, sameCategories,
  type CategoryOperation, type CategoryTitle, type NormalizeCategory, type Patch } from './category.js'

export interface Member {
  pageid: number
  ns?: number
  title: string
}

type Continue = { continue: string; cmcontinue: string }
type Api = Pick<InPageEdit['api'], 'get' | 'post' | 'postWithToken'>

export async function listMembers(api: Api, category: CategoryTitle, cursor?: Continue) {
  const { data } = await api.get<{ query?: { categorymembers?: Member[] }; continue?: Continue }>({
    action: 'query', list: 'categorymembers', cmtitle: category.text, cmprop: 'ids|title',
    cmlimit: 50, formatversion: 2, ...cursor,
  })
  if (!Array.isArray(data?.query?.categorymembers)) throw new Error('Invalid categorymembers response')
  return { members: data.query.categorymembers.filter(member => member.ns !== 10), cursor: data.continue }
}

export async function existingCategory(api: Api, target: CategoryTitle): Promise<boolean> {
  const { data } = await api.get<{ query?: { pages?: Array<{ ns: number; pageid?: number; redirect?: boolean }> } }>({
    action: 'query', prop: 'info', titles: target.text, formatversion: 2,
  })
  const page = data?.query?.pages?.[0]
  return page?.ns === 14 && !!page.pageid && !page.redirect
}

interface Slot {
  contentmodel?: string
  content?: string
}

export interface PlannedEdit extends Patch {
  page: Member
  revid: number
  start: string
}

export async function previewMember(api: Api, member: Member, operation: CategoryOperation, source: CategoryTitle,
  target: CategoryTitle | undefined, normalize: NormalizeCategory, active: () => boolean,
): Promise<PlannedEdit | undefined> {
  const { data } = await api.get<{ curtimestamp?: string; query?: { pages?: Array<{
    pageid?: number; ns: number; title: string; redirect?: boolean; actions?: { edit?: boolean }
    revisions?: Array<{ revid: number; slots?: { main?: Slot } }>
  }> } }>({
    action: 'query', prop: 'info|revisions', pageids: member.pageid, intestactions: 'edit', intestactionsdetail: 'boolean',
    rvprop: 'ids|content|contentmodel', rvslots: 'main', curtimestamp: true, formatversion: 2,
  })
  const page = data?.query?.pages?.[0]
  const rev = page?.revisions?.[0]
  const slot = rev?.slots?.main
  if (!active() || page?.pageid !== member.pageid || page.title !== member.title || page.ns === 10 || page.redirect ||
      page.actions?.edit !== true || !rev?.revid || !data?.curtimestamp ||
      slot?.contentmodel !== 'wikitext' || typeof slot.content !== 'string') return
  const patch = planCategoryPatch(slot.content, operation, source, target, normalize)
  if (!patch) return

  const readCategories = async (text: string) => {
    const { data: parsed } = await api.post<{ parse?: { categories?: Array<{ category: string }> } }>({
      action: 'parse', title: page.title, text, contentmodel: 'wikitext', prop: 'categories', formatversion: 2,
    })
    if (!Array.isArray(parsed?.parse?.categories)) throw new Error('Missing rendered categories')
    return new Set(parsed.parse.categories.map(({ category }) => category))
  }
  const before = await readCategories(slot.content)
  const expected = expectedCategories(before, operation, source, target)
  if (!expected || !active()) return
  if (!sameCategories(expected, await readCategories(patch.text)) || !active()) return
  return { ...patch, page: member, revid: rev.revid, start: data.curtimestamp }
}

export async function saveMember(api: Api, row: PlannedEdit, viewer: string, summary: string): Promise<void> {
  const { data } = await api.postWithToken<{ edit?: { result?: string } }>('csrf', {
    action: 'edit', pageid: row.page.pageid, text: row.text, summary, watchlist: 'nochange',
    baserevid: row.revid, starttimestamp: row.start, nocreate: true, assert: 'user', assertuser: viewer,
  }, { shouldRetry: () => false })
  if (data?.edit?.result !== 'Success') throw new Error('Edit not confirmed')
}

/** Wait only between confirmed saves; stopping the batch cancels queued work. */
export function waitForEditInterval(seconds: number, signal: AbortSignal): Promise<boolean> {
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
