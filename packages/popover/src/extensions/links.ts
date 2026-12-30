import type { CompareOptions, WikiLinkMetadata } from '@inpageedit/core'

const NS_USER = 2
const NS_USER_TALK = 3

/** Whether the link simply shows a page: no action, old revision, diff or other parameters. */
export function isPlainView(link: WikiLinkMetadata): boolean {
  return (
    link.action === 'view' && [...link.params.keys()].every((k) => k === 'title' || k === 'variant')
  )
}

/** The account or IP address a link is about: its user page, talk page or contributions */
export function accountName(link: WikiLinkMetadata): string | null {
  const page = link.title
  let name: string | null | undefined
  if (page?.isSpecial('contributions')) {
    name = page.getMainDBKey().split('/').slice(1).join('/') || link.params.get('target')
  } else if (
    page &&
    [NS_USER, NS_USER_TALK].includes(page.getNamespaceId()) &&
    // An account without a user page still is an account
    (isPlainView(link) || link.params.has('redlink'))
  ) {
    name = page.getMainText()
  }
  // A slash: a user's subpage, or the contributions of an IP range
  return name && !name.includes('/') ? name.replaceAll('_', ' ') : null
}

/** Compare parameters of `?diff=…&oldid=…`, `?diff=1`, `Special:Diff/1/2` or `Special:Diff/1`. */
export function compareFromLink(link: WikiLinkMetadata): Partial<CompareOptions> | null {
  let from: string | null | undefined
  let to: string | null | undefined
  if (link.title?.isSpecial('diff')) {
    ;[, from, to] = link.title.getMainDBKey().split('/')
  } else if (link.params.has('diff')) {
    from = link.params.get('oldid')
    to = link.params.get('diff')
    if (!from) [from, to] = [to, null]
  }
  if (!from || !/^\d+$/.test(from)) return null
  to ||= 'prev'
  if (/^\d+$/.test(to)) return { fromrev: Number(from), torev: Number(to) }
  if (to === 'prev' || to === 'next' || to === 'cur')
    return { fromrev: Number(from), torelative: to }
  return null
}
