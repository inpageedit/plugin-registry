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
  current: () => boolean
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
      rcprop: 'ids|patrolled',
      rclimit: 50,
      ...next,
    })
    if (!current() || hasRecentChangesWarning(data?.warnings)) return false
    const match = data?.query?.recentchanges?.find((entry) => entry.revid === target.revid)
    if (match) {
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
