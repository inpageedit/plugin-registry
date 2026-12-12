export function patrolRevision(options: object, toRevision: unknown): number | undefined {
  // A preview comparing unsaved text is not a review of two saved revisions.
  if (Object.entries(options).some(([key, value]) =>
    value !== undefined && /^(?:from|to)text(?:-|$)/.test(key)
  )) return
  if (typeof toRevision === 'number' && Number.isSafeInteger(toRevision) && toRevision > 0) {
    return toRevision
  }
}
