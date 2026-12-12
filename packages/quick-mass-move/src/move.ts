import type { InPageEdit } from '@inpageedit/core'

export interface Pair { from: string; to: string }
export interface Row extends Pair { pageid: number }
export interface MoveOptions { talk: boolean; subpages: boolean; noRedirect: boolean }
const defaults: MoveOptions = { talk: true, subpages: false, noRedirect: false }
type Api = Pick<InPageEdit['api'], 'post' | 'postWithToken'>
interface Page {
  title: string
  ns: number
  pageid?: number
  talkid?: number
  missing?: boolean
  invalid?: boolean
  actions?: Record<string, boolean>
}
interface Query {
  query?: { pages?: Page[]; normalized?: Array<{ from: string; to: string }> }
}

export class PlanError extends Error {
  constructor(public code: 'syntax' | 'limit' | 'overlap' | 'source' | 'destination' | 'talkDestination' | 'changed', public detail: string) {
    super(code)
  }
}
export function parsePairs(input: string, normalize: (title: string) => string | undefined, limit: number): Pair[] {
  const pairs: Pair[] = []
  for (const [index, line] of input.split(/\r?\n/).entries()) {
    if (!line.trim()) continue
    if (pairs.length === limit) throw new PlanError('limit', String(limit))
    const parts = line.includes('\t') ? line.split('\t') : line.split(/\s+(?:→|->)\s+/)
    const from = parts.length === 2 ? normalize(parts[0].trim()) : undefined
    const to = parts.length === 2 ? normalize(parts[1].trim()) : undefined
    if (!from || !to) throw new PlanError('syntax', String(index + 1))
    pairs.push({ from, to })
  }
  if (!pairs.length) throw new PlanError('syntax', '1')
  assertUnique(pairs)
  return pairs
}

function assertUnique(pairs: readonly Pair[]) {
  const used = new Set<string>()
  for (const { from, to } of pairs) {
    if (from === to || used.has(from) || used.has(to)) throw new PlanError('overlap', `${from} → ${to}`)
    used.add(from)
    used.add(to)
  }
}

async function readTitles(api: Api, titles: string[], viewer: string) {
  const { data } = await api.post<Query>({
    action: 'query', prop: 'info', inprop: 'talkid', titles, formatversion: 2,
    intestactions: 'edit|move|move-target', intestactionsdetail: 'boolean',
    assert: 'user', assertuser: viewer,
  })
  if (!Array.isArray(data?.query?.pages)) throw new Error('Missing page information')
  const pages = new Map(data.query.pages.map(page => [page.title, page]))
  for (const { from, to } of data.query.normalized ?? []) {
    const page = pages.get(to)
    if (page) pages.set(from, page)
  }
  return pages
}

function checkPair(pair: Pair, pages: Map<string, Page>, talk: boolean): Row {
  const source = pages.get(pair.from)
  const target = pages.get(pair.to)
  if (!source?.pageid || source.pageid < 1 || source.ns < 0 || source.ns === 6 || source.ns === 8 ||
      source.invalid || source.missing || source.actions?.move !== true || source.actions.edit !== true) {
    throw new PlanError('source', pair.from)
  }
  if (!target?.missing || target.pageid || target.invalid || target.ns < 0 || target.ns === 6 || target.ns === 8 ||
      target.actions?.edit !== true || target.actions['move-target'] !== true) {
    throw new PlanError('destination', pair.to)
  }
  if (talk && source.talkid && target.talkid) throw new PlanError('talkDestination', target.title)
  return { from: source.title, to: target.title, pageid: source.pageid }
}

export async function prepare(api: Api, pairs: Pair[], viewer: string, active: () => boolean, options = defaults): Promise<Row[]> {
  const rows: Row[] = []
  for (let i = 0; i < pairs.length && active(); i += 25) {
    const chunk = pairs.slice(i, i + 25)
    const pages = await readTitles(api, chunk.flatMap(({ from, to }) => [from, to]), viewer)
    if (!active()) return []
    rows.push(...chunk.map(pair => checkPair(pair, pages, options.talk)))
  }
  assertUnique(rows)
  if (options.subpages) {
    const titles = new Set(rows.flatMap(({ from, to }) => [from, to]))
    for (const title of titles) {
      for (let slash = title.indexOf('/'); slash >= 0; slash = title.indexOf('/', slash + 1)) {
        if (titles.has(title.slice(0, slash))) throw new PlanError('overlap', title)
      }
    }
  }
  if (new Set(rows.map(row => row.pageid)).size !== rows.length) throw new PlanError('overlap', '')
  return rows
}

export async function moveOne(api: Api, row: Row, viewer: string, reason: string, active: () => boolean, options = defaults): Promise<false | 'moved' | 'talkFailed' | 'subpagesFailed' | 'overwritten'> {
  const pages = await readTitles(api, [row.from, row.to], viewer)
  if (!active()) return false
  const checked = checkPair(row, pages, options.talk)
  if (checked.pageid !== row.pageid || checked.from !== row.from || checked.to !== row.to) {
    throw new PlanError('changed', row.from)
  }
  const { data } = await api.postWithToken<{
    move?: {
      from?: string; to?: string; moveoverredirect?: boolean; talkmoveoverredirect?: boolean
      'talkmove-error-code'?: string; 'talkmove-errors'?: unknown[]
      subpages?: unknown; 'subpages-talk'?: unknown
    }
  }>('csrf', {
    action: 'move', fromid: row.pageid, to: row.to, reason, watchlist: 'nochange',
    ...(options.talk ? { movetalk: true } : {}),
    ...(options.subpages ? { movesubpages: true } : {}),
    ...(options.noRedirect ? { noredirect: true } : {}),
    formatversion: 2, assert: 'user', assertuser: viewer,
  }, { shouldRetry: () => false })
  if (data?.move?.from !== row.from || data.move.to !== row.to) {
    throw new Error('Move outcome requires manual review')
  }
  // MediaWiki moves the page first and reports talk-page problems separately.
  if (data.move.moveoverredirect || data.move.talkmoveoverredirect) return 'overwritten'
  if (data.move['talkmove-error-code'] || data.move['talkmove-errors']?.length) return 'talkFailed'
  if (hasSubpageFailure(data.move.subpages) || hasSubpageFailure(data.move['subpages-talk'])) return 'subpagesFailed'
  return 'moved'
}

function hasSubpageFailure(result: unknown): boolean {
  if (result == null) return false
  if (Array.isArray(result)) return result.some(hasSubpageFailure)
  if (typeof result !== 'object') return true
  return 'errors' in result || 'error' in result || 'code' in result || ('from' in result && !('to' in result))
}

export function pause(seconds: number, signal: AbortSignal): Promise<boolean> {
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
