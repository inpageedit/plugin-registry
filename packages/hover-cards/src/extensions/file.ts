import type { InPageEdit } from '@inpageedit/core'
import { translator } from '../locales/index.js'
import type { HoverCardAction } from '../shell/index.js'
import { cached } from './cached.js'
import { facts, formatBytes, formatTime, image, text } from './content.js'
import { excerptFromSource, truncate } from './excerpt.js'
import { isPlainView } from './links.js'
import { leadSource, NS_FILE, sourceOptions } from './wiki.js'

function htmlToText(html: string): string {
  // DOMParser neither runs scripts nor loads images
  const { body } = new DOMParser().parseFromString(html, 'text/html')
  for (const el of body.querySelectorAll('style, script')) el.remove()
  return body.textContent ?? ''
}

/** Thumbnail, description, dimensions, type and uploader of a file */
export default {
  name: 'hover-cards-file',
  inject: ['hoverCards', 'api', 'wiki', 'currentPage', 'i18n'],
  apply(ctx: InPageEdit) {
    const t = translator(ctx, 'file')
    const action = translator(ctx, 'actions')
    // The source is only the fallback for wikis without CommonsMetadata / TextExtracts
    let hasDescriptions = false

    const load = cached(ctx, async (name: string) => {
      const { data } = await ctx.api.get({
        action: 'query',
        titles: name,
        redirects: 1,
        converttitles: 1,
        prop: hasDescriptions ? 'imageinfo|extracts' : 'imageinfo|extracts|revisions',
        iiprop: 'url|size|mime|user|timestamp|extmetadata',
        iiextmetadatafilter: 'ImageDescription',
        iiextmetadatalanguage: ctx.currentPage.pageContext.wgUserLanguage,
        iiurlwidth: 330,
        ...(!hasDescriptions && { rvprop: 'content', rvslots: 'main', rvsection: 0 }),
        exintro: 1,
        explaintext: 1,
        exchars: 200,
      })
      const page = (data as any)?.query?.pages?.[0]
      const file = page?.imageinfo?.[0]
      // `missing` alone only says that this wiki has no page for the file
      if (!file) return null
      const description = file.extmetadata?.ImageDescription?.value
      hasDescriptions ||= description !== undefined || page.extract !== undefined
      const { imagerepository } = page
      const repository = ctx.wiki.fileRepos.find(({ name }) => name === imagerepository)
      return {
        title: page.title as string,
        /** Whether this wiki has a page for the file; shared files often have none */
        hasPage: !page.missing,
        repository:
          imagerepository && imagerepository !== 'local'
            ? repository?.displayname || (imagerepository as string)
            : undefined,
        thumbnail: file.thumburl as string | undefined,
        description:
          truncate(htmlToText(String(description ?? ''))) ||
          truncate(page.extract ?? '') ||
          excerptFromSource(leadSource(page.revisions?.[0]), sourceOptions(ctx)),
        // Sound and documents have none
        dimensions:
          file.width > 0 && file.height > 0 ? `${file.width} × ${file.height}` : undefined,
        size: file.size as number | undefined,
        mime: file.mime as string | undefined,
        uploader: file.user as string | undefined,
        uploaded: file.timestamp as string | undefined,
        url: file.url as string | undefined,
        descriptionUrl: file.descriptionurl as string | undefined,
      }
    })

    ctx.hoverCards.register<string>({
      id: 'file',
      match(link) {
        const page = link.title
        return page?.getNamespaceId() === NS_FILE && isPlainView(link)
          ? page.getPrefixedText()
          : null
      },
      async render(name) {
        const file = await load(name)
        if (!file) return
        const { title } = file
        const time = file.uploaded && formatTime(file.uploaded)
        const actions: HoverCardAction[] = []
        if (file.url)
          actions.push({
            id: 'original-file',
            label: action('originalFile'),
            href: file.url,
            title,
          })
        actions.push({
          id: 'file-usage',
          label: action('fileUsage'),
          href: ctx.getUrl(`Special:WhatLinksHere/${title}`),
          title,
        })
        if (file.hasPage) {
          actions.push(
            {
              id: 'history',
              label: action('history'),
              href: ctx.getUrl(title, { action: 'history' }),
              title,
            },
            {
              id: 'edit',
              label: action('editDescription'),
              href: ctx.getUrl(title, { action: 'edit' }),
              title,
            },
          )
        } else if (file.descriptionUrl) {
          actions.push({
            id: 'description-page',
            label: action('descriptionPage'),
            href: file.descriptionUrl,
            title,
          })
        }
        return {
          body: [
            ...(file.thumbnail ? [image(file.thumbnail)] : []),
            ...(file.description ? [text(file.description)] : []),
            facts(
              [file.dimensions, file.size !== undefined && formatBytes(file.size), file.mime]
                .filter(Boolean)
                .join(' · '),
              time && (file.uploader ? t('uploadedBy', { time, user: file.uploader }) : time),
              file.repository && t('fromRepository', { name: file.repository }),
            ),
          ],
          actions,
        }
      },
    })
  },
}
