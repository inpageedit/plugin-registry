import type { InPageEdit } from '@inpageedit/core'
import type { SourceOptions } from './excerpt.js'

export const NS_FILE = 6
const NS_CATEGORY = 14
const NS_MODULE = 828

export function sourceOptions(ctx: InPageEdit): SourceOptions {
  const names = (id: number) => {
    const { canonical, aliases = [] } = ctx.wiki.namespaceMap.find((ns) => ns.id === id) ?? {}
    const all = [ctx.wiki.namespaces[id]?.name, canonical, ...aliases]
    return [...new Set(all)].filter((name) => !!name) as string[]
  }
  return {
    fileNamespaces: names(NS_FILE),
    categoryNamespaces: names(NS_CATEGORY),
    variants: userLanguages(ctx),
    thumbAliases: ctx.wiki.magicWords.find(({ name }) => name === 'img_thumbnail')?.aliases,
  }
}

function userLanguages(ctx: InPageEdit): string[] {
  const { wgUserVariant, wgUserLanguage } = ctx.currentPage.pageContext as {
    wgUserVariant?: string
    wgUserLanguage?: string
  }
  return [wgUserVariant, wgUserLanguage].filter((code) => !!code) as string[]
}

/** Whether `rvsection` works on a page: scripts, stylesheets and data have no sections */
export function hasLeadSection(title: string, namespace: number): boolean {
  // Old MediaWiki fails the whole query for these instead of leaving out the content
  return namespace !== NS_MODULE && !/\.(?:js|css|json)$/.test(title)
}

/** The wikitext of a revision asked for with `rvsection=0` */
export function leadSource(revision: any): string {
  const main = revision?.slots?.main
  return (main?.contentmodel === 'wikitext' && main.content) || ''
}

/** Localized names of user groups, each asked for once */
export class GroupNames {
  private readonly names = new Map<string, Promise<string>>()

  constructor(private readonly ctx: InPageEdit) {}

  get(groups: string[]): Promise<string[]>
  get(groups: (string | undefined)[]): Promise<(string | undefined)[]>
  async get(groups: (string | undefined)[]) {
    const unknown = groups.filter((group) => group && !this.names.has(group)) as string[]
    if (unknown.length) {
      const request = this.fetch(unknown)
      for (const group of unknown) {
        this.names.set(
          group,
          request.then((names) => names.get(group) ?? group),
        )
      }
    }
    return Promise.all(groups.map((group) => group && this.names.get(group)))
  }

  private async fetch(groups: string[]): Promise<Map<string, string>> {
    const names = new Map<string, string>()
    try {
      const { data } = await this.ctx.api.get({
        action: 'query',
        meta: 'allmessages',
        ammessages: [...new Set(groups)].map((group) => `group-${group}`).join('|'),
        amlang: this.ctx.currentPage.pageContext.wgUserLanguage,
      })
      for (const { name, content } of (data as any)?.query?.allmessages ?? []) {
        if (content) names.set(name.slice('group-'.length), content)
      }
    } catch {
      // The group ids do
    }
    return names
  }
}
