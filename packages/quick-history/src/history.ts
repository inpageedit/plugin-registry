/** One revision as `prop=revisions` returns it (formatversion 2) */
export interface ApiRevision {
  revid: number
  parentid: number
  timestamp?: string
  user?: string
  userhidden?: boolean
  anon?: boolean
  temp?: boolean
  minor?: boolean
  size?: number
  parsedcomment?: string
  commenthidden?: boolean
  sha1?: string
  /** Set when the revision's content is hidden; `sha1` is then given only to who may see it */
  sha1hidden?: boolean
  tags?: string[]
}

export interface ApiHistory {
  continue?: { rvcontinue?: string }
  query?: {
    pages?: { missing?: boolean; revisions?: ApiRevision[] }[]
  }
}

export interface HistoryRow extends ApiRevision {
  /** Size change against the parent revision; undefined when the parent is not the next row */
  delta?: number
  /** The user may read the content: it can be viewed, compared and edited */
  readable: boolean
  /** The parent revision, unless there is none or the user may not read it */
  previous?: number
}

/** `missing`: no such page; `invalid`: a title that has no history (special pages, bad titles) */
export class HistoryError extends Error {
  readonly reason: 'missing' | 'invalid'

  constructor(reason: 'missing' | 'invalid') {
    super(reason)
    this.reason = reason
  }
}

/**
 * Name of a change tag from its interface message `tag-<name>`, as plain text. A wiki hides a tag
 * by making the message empty or "-"; the name is then empty.
 */
export function tagLabel(tag: string, message?: { content?: string; missing?: boolean }): string {
  if (!message || message.missing) return tag
  const text = (message.content ?? '')
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, '$1')
    .replace(/'{2,}|<[^>]*>/g, '')
    .trim()
  return text === '-' ? '' : text
}

const isReadable = ({ sha1, sha1hidden }: ApiRevision) => !sha1hidden || sha1 !== undefined

export function toRow(revision: ApiRevision, older?: ApiRevision): HistoryRow {
  const { size, parentid } = revision
  let delta: number | undefined
  if (size !== undefined) {
    if (parentid === 0) delta = size
    else if (older?.revid === parentid && older.size !== undefined) delta = size - older.size
  }
  const parentHidden = older?.revid === parentid && !isReadable(older)
  return {
    ...revision,
    delta,
    readable: isReadable(revision),
    previous: parentid && !parentHidden ? parentid : undefined,
  }
}

/** Reads a page's history from the newest revision, one batch per `next()`. */
export class HistoryReader {
  private request: (rvcontinue?: string) => Promise<ApiHistory>
  private cursor?: string
  /** The last revision of a batch waits for the next one, which holds its parent's size */
  private held: ApiRevision[] = []

  constructor(request: (rvcontinue?: string) => Promise<ApiHistory>) {
    this.request = request
  }

  get hasMore() {
    return this.cursor !== undefined
  }

  async next(): Promise<HistoryRow[]> {
    const data = await this.request(this.cursor)
    const page = data.query?.pages?.[0]
    if (page?.missing) throw new HistoryError('missing')
    if (!page?.revisions) throw new HistoryError('invalid')
    const revisions = [...this.held, ...page.revisions]
    this.cursor = data.continue?.rvcontinue
    this.held = this.hasMore ? revisions.splice(-1) : []
    return revisions.map((revision, i) => toRow(revision, revisions[i + 1] ?? this.held[0]))
  }
}
