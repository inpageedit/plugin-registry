import './style.scss'
import type { InArticleLink, InPageEdit, IWikiTitle } from '@inpageedit/core'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'

const preferenceNamespace = 'in-cat-edit'
const counterpartSlotClass = 'ipe-in-cat-edit-counterpart-slot'

// JSX Components
const EditButton = ({
  isRedLink,
  onClick,
}: {
  isRedLink: boolean
  onClick: (e: MouseEvent) => void
}) =>
  (
    <a
      href="#ipe://quick-edit/"
      class={`ipe-in-cat-edit__edit ${isRedLink ? 'ipe-in-cat-edit__edit--create' : ''}`}
      style="user-select: none; margin-left: 0.2em;"
      onClick={onClick}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="ipe-icon ipe-icon--pencil-bolt"
      >
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4" />
        <path d="M13.5 6.5l4 4" />
        <path d="M19 16l-2 3h4l-2 3" />
      </svg>
    </a>
  ) as HTMLAnchorElement

const CounterpartLinks = ({
  counterpartTitle,
  isMissing,
  onCounterpartEditClick,
}: {
  counterpartTitle: IWikiTitle
  isMissing: boolean
  onCounterpartEditClick: (e: MouseEvent) => void
}) => {
  const isCounterpartSubject = counterpartTitle.equals(counterpartTitle.getSubjectPage())
  const counterpartText = isCounterpartSubject ? 'Main' : 'Talk'
  const counterpartPrefixed = counterpartTitle.getPrefixedText()

  let href = counterpartTitle.getURL().toString()
  if (isMissing) {
    const url = new URL(href, window.location.origin)
    url.searchParams.set('action', 'edit')
    url.searchParams.set('redlink', '1')
    href = url.pathname + url.search
  }

  return (
    <span class="ipe-in-cat-edit-counterpart">
      {' ('}
      <a href={href} title={counterpartPrefixed} class={isMissing ? 'new' : ''}>
        {counterpartText}
      </a>
      <EditButton isRedLink={isMissing} onClick={onCounterpartEditClick} />
      {')'}
    </span>
  ) as HTMLSpanElement
}

type AnchorModel = {
  anchor: HTMLAnchorElement
  titlePrefixed: string
  counterpart?: {
    title: IWikiTitle
    prefixed: string
  }
}

export default {
  name: 'in-cat-edit',
  inject: ['quickEditUI', 'inArticleLinks'],
  apply: (ctx: InPageEdit) => {
    ctx.i18n.define(preferenceNamespace, { en, 'zh-hans': zhHans })
    const prefs = ctx.preferences.define(preferenceNamespace, {
      schema: ctx.Schema.object({ showCounterpartLinks: ctx.Schema.boolean().default(true) }),
      form: {
        category: 'editor',
        title: '.title',
        fields: [{ key: 'showCounterpartLinks', type: 'boolean', label: '.showCounterpartLinks' }],
      },
    })

    // Only run in Category namespace
    if (ctx.currentPage.wikiTitle?.getNamespaceId() !== 14) return

    // Per instance, so a re-enabled plugin decorates the anchors again
    const processed = new WeakSet<HTMLAnchorElement>()
    const counterpartLinks = new WeakMap<Element, HTMLSpanElement>()

    const onContent = async ($content: JQuery) => {
      const content = $content[0]
      if (!content) return

      const allContainers = Array.from(
        content.querySelectorAll(
          '.mw-category, #mw-subcategories, #mw-pages, #mw-category-media'
        )
      ) as HTMLElement[]

      // Filter out containers that are inside other containers to avoid double processing
      const uniqueContainers = allContainers.filter((container, _, self) => {
        return !self.some((other) => other !== container && other.contains(container))
      })

      if (!uniqueContainers.length) return

      const anchors: InArticleLink[] = []
      uniqueContainers.forEach((container) => {
        anchors.push(...ctx.inArticleLinks.scanAnchors(container))
      })

      const models: AnchorModel[] = []
      const titlesToCheck: string[] = []

      // Build models
      for (const { anchor, title } of anchors) {
        if (!title) continue

        const titlePrefixed = title.getPrefixedText()
        const counterpartTitle = getCounterpartTitle(title)

        const model: AnchorModel = { anchor, titlePrefixed }

        if (counterpartTitle) {
          const counterpartPrefixed = counterpartTitle.getPrefixedText()
          model.counterpart = {
            title: counterpartTitle,
            prefixed: counterpartPrefixed,
          }
          titlesToCheck.push(counterpartPrefixed)
        }

        models.push(model)
      }

      const missingTitles = await getMissingTitles(titlesToCheck, ctx.api)
      // Disposed while the request was pending
      if (!ctx.scope.isActive) return

      // Render
      for (const { anchor, titlePrefixed, counterpart } of models) {
        if (processed.has(anchor)) continue
        processed.add(anchor)

        const fragment = document.createDocumentFragment()

        // 1. Edit button for current page
        fragment.appendChild(
          <EditButton
            isRedLink={false}
            onClick={(e) => {
              e.preventDefault()
              void ctx.quickEditUI.open({ title: titlePrefixed })
            }}
          />
        )

        // 2. Counterpart link and its edit button
        if (counterpart) {
          const { title: counterpartTitle, prefixed: counterpartPrefixed } = counterpart
          const isMissing = missingTitles.has(counterpartPrefixed)

          const links = (
            <CounterpartLinks
              counterpartTitle={counterpartTitle}
              isMissing={isMissing}
              onCounterpartEditClick={(e) => {
                e.preventDefault()
                void ctx.quickEditUI.open({ title: counterpartPrefixed })
              }}
            />
          ) as HTMLSpanElement

          const slot = <span class={counterpartSlotClass} />
          counterpartLinks.set(slot, links)
          if (prefs.get('showCounterpartLinks')) slot.append(links)
          fragment.appendChild(slot)
        }

        ctx.mount(anchor, fragment, 'after')
      }
    }

    ctx.effect(() => {
      const unwatch = prefs.watch('showCounterpartLinks', (show) => {
        for (const slot of document.querySelectorAll(`.${counterpartSlotClass}`)) {
          const links = counterpartLinks.get(slot)
          if (!links) continue
          if (show) slot.append(links)
          else links.remove()
        }
      })

      const hook = mw.hook('wikipage.content')
      hook.add(onContent)
      return () => {
        hook.remove(onContent)
        unwatch()
      }
    })
  },
}

const getCounterpartTitle = (title: IWikiTitle): IWikiTitle | null => {
  const subject = title.getSubjectPage()
  if (title.equals(subject)) {
    return title.getTalkPage()
  }
  return subject
}

const getMissingTitles = async (
  titles: string[],
  api: InPageEdit['api'],
  chunkSize = 50
): Promise<Set<string>> => {
  const missing = new Set<string>()
  const requests: Promise<void>[] = []

  for (let i = 0; i < titles.length; i += chunkSize) {
    const chunk = titles.slice(i, i + chunkSize)

    requests.push(
      api
        .post({
          action: 'query',
          titles: chunk.join('|'),
          format: 'json',
          formatversion: 2,
        })
        .then((response: any) => {
          const query = response.data?.query || response.query
          query?.pages?.forEach((page: any) => {
            if (page.missing) {
              missing.add(page.title)
            }
          })
        })
        .catch((e: unknown) => {
          console.error('[in-cat-edit] Failed to check page existence', e)
        })
    )
  }

  await Promise.all(requests)
  return missing
}
