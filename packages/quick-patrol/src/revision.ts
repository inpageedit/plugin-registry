export function patrolRevision(options: object, toRevision: unknown): number | undefined {
  // A preview comparing unsaved text is not a review of two saved revisions.
  if (Object.entries(options).some(([key, value]) =>
    value !== undefined && /^(?:from|to)text(?:-|$)/.test(key)
  )) return
  if (typeof toRevision === 'number' && Number.isSafeInteger(toRevision) && toRevision > 0) {
    return toRevision
  }
}

interface RecentChangesResponse {
  data?: {
    warnings?: unknown
    continue?: { continue?: string; rccontinue?: string }
    query?: {
      recentchanges?: Array<{
        revid?: number
        userid?: number
        user?: string
        unpatrolled?: boolean | ''
        patrolled?: boolean | ''
        autopatrolled?: boolean | ''
      }>
    }
  }
}

function hasRecentChangesWarning(warnings: unknown): boolean {
  if (Array.isArray(warnings)) return warnings.some((warning) =>
    warning?.module === 'recentchanges' || warning?.module === 'query+recentchanges'
  )
  return !!warnings && typeof warnings === 'object' && 'recentchanges' in warnings
}

export async function isUnpatrolled(
  get: (params: Record<string, string | number>) => Promise<RecentChangesResponse>,
  target: { revid: number; title: string; timestamp: string },
  current: () => boolean,
  viewerWithoutAutopatrol?: { id: number; name: string }
): Promise<boolean> {
  const seen = new Set<string>()
  let next: { continue?: string; rccontinue?: string } = {}
  while (current()) {
    const { data } = await get({
      action: 'query',
      list: 'recentchanges',
      rctitle: target.title,
      rcstart: target.timestamp,
      rcend: target.timestamp,
      rcdir: 'older',
      rctype: 'edit|new',
      rcshow: 'unpatrolled',
      rcprop: viewerWithoutAutopatrol ? 'ids|patrolled|userid|user' : 'ids|patrolled',
      rclimit: 50,
      ...next,
    })
    if (!current() || hasRecentChangesWarning(data?.warnings)) return false
    const match = data?.query?.recentchanges?.find((entry) => entry.revid === target.revid)
    if (match) {
      // MediaWiki disallows self-patrol without autopatrol. User IDs distinguish registered
      // (including temporary) accounts; only anonymous identities need a name comparison.
      if (viewerWithoutAutopatrol) {
        const { id, name } = viewerWithoutAutopatrol
        if (!Number.isSafeInteger(id) || id < 0 || !Number.isSafeInteger(match.userid)) return false
        if (id === match.userid && (id !== 0 || !name || !match.user || name === match.user)) {
          return false
        }
      }
      const unmarked = (flag: boolean | '' | undefined) => flag === undefined || flag === false
      // Unmarked is not necessarily patrollable (e.g. on new-page-only patrol wikis).
      return (match.unpatrolled === true || match.unpatrolled === '') &&
        unmarked(match.patrolled) && unmarked(match.autopatrolled)
    }
    const continuation = data?.continue
    if (!continuation?.rccontinue || seen.has(continuation.rccontinue)) return false
    seen.add(continuation.rccontinue)
    next = continuation
  }
  return false
}
