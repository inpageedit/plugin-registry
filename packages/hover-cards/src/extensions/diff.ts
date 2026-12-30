import type { CompareOptions, InPageEdit } from '@inpageedit/core'
import { h } from '../dom.js'
import { translator } from '../locales/index.js'
import { cached } from './cached.js'
import { facts, formatTime, text } from './content.js'
import { compareFromLink } from './links.js'

interface Query {
  /** The page named by the link, which the card's title shows already */
  page?: string
  compare: Partial<CompareOptions>
}

/** The changed lines of a diff */
export default {
  name: 'hover-cards-diff',
  inject: ['hoverCards', 'quickDiff', 'wiki', 'i18n'],
  apply(ctx: InPageEdit) {
    const t = translator(ctx, 'diff')
    const action = translator(ctx, 'actions')
    const load = cached(ctx, (compare: Query['compare']) => ctx.quickDiff.compare(compare))

    ctx.hoverCards.register<Query>({
      id: 'diff',
      match(link) {
        const compare = compareFromLink(link)
        if (!compare) return null
        const page = link.title?.getPrefixedText() ?? link.params.get('title')?.replaceAll('_', ' ')
        return { page, compare }
      },
      async render({ page, compare }) {
        const diff = await load(compare)
        const { fromrevid, torevid, totitle: title = '', fromsize = 0, tosize } = diff
        const time = diff.totimestamp && formatTime(diff.totimestamp)
        const user = !diff.touserhidden && diff.touser
        const change = tosize === undefined ? undefined : tosize - fromsize
        const table = h('table', { className: 'ipe-hover-card__diff' })
        // The rows of MediaWiki's own diff, escaped by the server
        table.innerHTML = diff.body
        return {
          body: [
            facts(
              title !== page && title,
              time && (user ? t('editedBy', { time, user }) : time),
              !diff.tocommenthidden && diff.tocomment,
              change !== undefined &&
                t('sizeChange', { size: `${change > 0 ? '+' : ''}${change}` }),
            ),
            diff.body ? table : text(t('noChanges')),
          ],
          actions: [
            {
              id: 'diff',
              label: action('fullDiff'),
              href: ctx.getUrl(title, { ...(fromrevid && { oldid: fromrevid }), diff: torevid }),
              title,
            },
            {
              id: 'history',
              label: action('history'),
              href: ctx.getUrl(title, { action: 'history' }),
              title,
            },
          ],
        }
      },
    })
  },
}
