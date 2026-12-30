import type { InPageEdit } from '@inpageedit/core'
import { translator } from '../locales/index.js'
import { cached } from './cached.js'
import { facts, formatBytes, formatTime, image, text } from './content.js'
import { excerptFromSource, imageFromSource, truncate } from './excerpt.js'
import { accountName, isPlainView } from './links.js'
import { GroupNames, hasLeadSection, leadSource, NS_FILE, sourceOptions } from './wiki.js'

interface Query {
  title: string
  namespace: number
}

const IMAGE_WIDTH = 330

/** Excerpt, lead image, last edit, size and protection of a page */
export default {
  name: 'hover-cards-page',
  inject: ['hoverCards', 'api', 'wiki', 'currentPage', 'i18n'],
  apply(ctx: InPageEdit) {
    const t = translator(ctx, 'page')
    const action = translator(ctx, 'actions')
    const groups = new GroupNames(ctx)
    // The source is only the fallback for wikis without TextExtracts / PageImages. One answer with
    // an extract and one with an image prove that this wiki has both
    let hasExtracts = false
    let hasPageImages = false

    const load = cached(ctx, async ({ title, namespace }: Query) => {
      const withSource = !(hasExtracts && hasPageImages) && hasLeadSection(title, namespace)
      const { data } = await ctx.api.get({
        action: 'query',
        titles: title,
        redirects: 1,
        converttitles: 1,
        // A wiki without one of the extensions only adds a warning to its answer
        prop: 'info|revisions|extracts|pageimages',
        inprop: 'protection',
        rvprop: withSource ? 'timestamp|user|content' : 'timestamp|user',
        ...(withSource && { rvslots: 'main', rvsection: 0 }),
        exintro: 1,
        explaintext: 1,
        exchars: 200,
        piprop: 'thumbnail',
        pithumbsize: IMAGE_WIDTH,
        pilicense: 'any',
      })
      const query = (data as any)?.query
      const page = query?.pages?.[0]
      if (!page || page.missing || page.invalid) return null
      hasExtracts ||= page.extract !== undefined
      hasPageImages ||= !!page.thumbnail

      const revision = page.revisions?.[0]
      const source = leadSource(revision)
      const options = sourceOptions(ctx)
      const file = page.thumbnail ? undefined : imageFromSource(source, options)
      const protection: { type: string; level: string }[] = page.protection ?? []
      const levels = ['edit', 'move'].map((type) => protection.find((p) => p.type === type)?.level)
      const [edit, move] = await groups.get(levels)
      return {
        title: page.title as string,
        redirected: !!query.redirects?.length,
        excerpt: truncate(page.extract ?? '') || excerptFromSource(source, options),
        image: (page.thumbnail?.source ??
          (file && ctx.getUrl(`Special:Redirect/file/${file}`, { width: IMAGE_WIDTH }))) as
          string | undefined,
        size: page.length as number,
        editor: revision?.user as string | undefined,
        edited: revision?.timestamp as string | undefined,
        edit,
        move,
      }
    })

    ctx.hoverCards.register<Query>({
      id: 'page',
      match(link) {
        const page = link.title
        // Files and accounts are more than their page
        if (!page || !isPlainView(link) || accountName(link)) return null
        const namespace = page.getNamespaceId()
        if (namespace < 0 || namespace === NS_FILE) return null
        return { title: page.getPrefixedText(), namespace }
      },
      async render(query) {
        const page = await load(query)
        if (!page) return
        const { title } = page
        const time = page.edited && formatTime(page.edited)
        return {
          body: [
            ...(page.image ? [image(page.image)] : []),
            ...(page.excerpt ? [text(page.excerpt)] : []),
            facts(
              page.redirected && t('redirectsTo', { title }),
              time && (page.editor ? t('editedBy', { time, user: page.editor }) : time),
              formatBytes(page.size),
              page.edit && t('editProtected', { group: page.edit }),
              page.move && page.move !== page.edit && t('moveProtected', { group: page.move }),
            ),
          ],
          actions: [
            {
              id: 'edit',
              label: action('edit'),
              href: ctx.getUrl(title, { action: 'edit' }),
              title,
            },
            {
              id: 'history',
              label: action('history'),
              href: ctx.getUrl(title, { action: 'history' }),
              title,
            },
            {
              id: 'backlinks',
              label: action('backlinks'),
              href: ctx.getUrl(`Special:WhatLinksHere/${title}`),
              title,
            },
          ],
        }
      },
    })
  },
}
