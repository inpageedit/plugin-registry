import type { InPageEdit } from '@inpageedit/core'
import { h } from '../dom.js'
import { translator } from '../locales/index.js'
import { cached } from './cached.js'
import { facts, formatNumber, formatTime } from './content.js'
import { accountName } from './links.js'
import { GroupNames } from './wiki.js'

interface Block {
  by?: string
  /** Undefined: no expiry */
  until?: string
  partial: boolean
}
interface Data {
  /** An IP address: no account, so no groups, edit count or registration */
  ip: boolean
  groups: string[]
  edits?: number
  registered?: string
  block?: Block
}

/** Groups every account is in */
const IMPLICIT = new Set(['*', 'user'])
/** Account names cannot contain a colon, so one means IPv6 */
const isIP = (name: string) => /^\d{1,3}(?:\.\d{1,3}){3}$/.test(name) || name.includes(':')

const toBlock = (by: string, expiry: string | undefined, partial: unknown): Block => ({
  by,
  until: !expiry || /^(?:inf|never$)/.test(expiry) ? undefined : expiry,
  partial: !!partial,
})

/** Groups, edit count, registration and block of an account */
export default {
  name: 'hover-cards-user',
  inject: ['hoverCards', 'api', 'wiki', 'currentPage', 'i18n'],
  apply(ctx: InPageEdit) {
    const t = translator(ctx, 'user')
    const action = translator(ctx, 'actions')
    const groups = new GroupNames(ctx)

    const load = cached(ctx, async (name: string): Promise<Data | null> => {
      if (isIP(name)) {
        const { data } = await ctx.api.get({
          action: 'query',
          list: 'blocks',
          bkip: name,
          bkprop: 'by|expiry|flags',
        })
        const found = (data as any)?.query?.blocks?.[0]
        return {
          ip: true,
          groups: [],
          block: found && toBlock(found.by, found.expiry, found.partial),
        }
      }
      const { data } = await ctx.api.get({
        action: 'query',
        list: 'users',
        ususers: name,
        usprop: 'groups|editcount|registration|blockinfo',
      })
      const user = (data as any)?.query?.users?.[0]
      if (!user || user.missing || user.invalid) return null
      return {
        ip: false,
        groups: await groups.get(
          (user.groups ?? []).filter((group: string) => !IMPLICIT.has(group)),
        ),
        edits: user.editcount,
        registered: user.registration ?? undefined,
        block: user.blockid
          ? toBlock(user.blockedby, user.blockexpiry, user.blockpartial)
          : undefined,
      }
    })

    const blockLine = ({ by, until, partial }: Block) =>
      h(
        'span',
        { className: 'ipe-hover-card__blocked' },
        [
          t(partial ? 'partiallyBlocked' : 'blocked'),
          until ? t('blockedUntil', { time: formatTime(until) }) : t('blockedForever'),
          by && t('blockedBy', { user: by }),
        ]
          .filter(Boolean)
          .join(' · '),
      )

    ctx.hoverCards.register<string>({
      id: 'user',
      match: accountName,
      async render(name) {
        const user = await load(name)
        const page = `User:${name}`
        const talk = `User talk:${name}`
        const contributions = `Special:Contributions/${name}`
        return {
          body: [
            user
              ? facts(
                  user.ip && t('ip'),
                  user.groups.join(t('comma')),
                  user.edits !== undefined && t('edits', { count: formatNumber(user.edits) }),
                  user.registered && t('registered', { time: formatTime(user.registered) }),
                  user.block && blockLine(user.block),
                )
              : facts(t('noAccount')),
          ],
          actions: [
            { id: 'user-page', label: action('userPage'), href: ctx.getUrl(page), title: page },
            { id: 'talk', label: action('talk'), href: ctx.getUrl(talk), title: talk },
            {
              id: 'contributions',
              label: action('contributions'),
              href: ctx.getUrl(contributions),
              title: contributions,
            },
          ],
        }
      },
    })
  },
}
