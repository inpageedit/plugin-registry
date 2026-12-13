import type { InPageEdit, QuickEditView } from '@inpageedit/core'

type Entry = { ns: number; title: string }
type FileInfo = { url?: string; thumburl?: string; mime?: string; size?: number; width?: number; height?: number }
type FilePage = { title: string; imageinfo?: FileInfo[] }
type Usage = { templates: Entry[]; images: string[] }
type SessionUsage = { users: number; lifetime: AbortController; parse?: Promise<Usage> }
type Target = { revision?: number }

// This hook is not in the registry's installed Core types yet (inpageedit-next#167).
type Load =
  | { kind: 'templates' | 'images'; target: Target; load: () => Promise<Entry[]> }
  | { kind: 'files'; target: Target; cursor?: string; limit: number; load: () => Promise<{
      files: ReturnType<typeof usageFile>[]
      cursor?: string
    }> }
  | { kind: 'backlinks'; target: Target }

const cursorPrefix = 'ipe-revision-usage:'

function oldRevision(view: QuickEditView): number | undefined {
  const revision = view.session.revision
  if (!view.session.page.isNew && revision?.isOld &&
      Number.isSafeInteger(revision.id) && revision.id > 0) return revision.id
}

function usageFile(page: FilePage) {
  const info = page.imageinfo?.[0]
  return {
    title: page.title,
    filename: page.title.slice(page.title.indexOf(':') + 1),
    missing: !info,
    fileUrl: info?.url,
    thumbUrl: info?.thumburl,
    mime: info?.mime,
    size: info?.size,
    width: info?.width || undefined,
    height: info?.height || undefined,
  }
}

function getUsage(ctx: InPageEdit, id: number, session: SessionUsage): Promise<Usage> {
  const { signal } = session.lifetime
  return session.parse ??= (async () => {
    const { data } = await ctx.api.get<{ parse?: Usage }>({
      action: 'parse',
      oldid: id,
      prop: 'templates|images',
      formatversion: 2,
    }, { signal })
    signal.throwIfAborted()
    const parsed = data.parse
    if (!Array.isArray(parsed?.templates) || !Array.isArray(parsed.images)) {
      throw new Error('Missing revision usage in parse response')
    }
    return {
      templates: [...new Map(parsed.templates.map((entry) => [entry.title, entry])).values()],
      images: [...new Set(parsed.images)].sort(),
    }
  })().catch((error: unknown) => {
    session.parse = undefined
    throw error
  })
}

async function getFilePage(
  ctx: InPageEdit,
  id: number,
  session: SessionUsage,
  cursor: string | undefined,
  limit: number,
) {
  const { images } = await getUsage(ctx, id, session)
  const offset = cursor ? Number(cursor.slice(cursorPrefix.length)) : 0
  const size = Number.isSafeInteger(limit) && limit > 0 ? Math.min(limit, 50) : 50
  if (!Number.isSafeInteger(offset) || offset < 0 || (cursor && !cursor.startsWith(cursorPrefix))) {
    throw new Error('Invalid revision usage cursor')
  }
  const titles = images.slice(offset, offset + size).map((name) => `File:${name}`)
  if (!titles.length) return { files: [] }
  // Use a read-only POST so long lists of percent-encoded titles cannot hit a proxy GET limit.
  const { signal } = session.lifetime
  const { data } = await ctx.api.post<{ query?: { pages?: FilePage[] } }>({
    action: 'query',
    titles: titles.join('|'),
    prop: 'imageinfo',
    iiprop: 'url|mime|size',
    iiurlwidth: 320,
    iilimit: 1,
    formatversion: 2,
  }, { signal })
  signal.throwIfAborted()
  if (!Array.isArray(data.query?.pages)) throw new Error('Missing image metadata in query response')
  const files = data.query.pages.map(usageFile)
  const key = (file: ReturnType<typeof usageFile>) => file.filename.replaceAll(' ', '_')
  files.sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0))
  return {
    files,
    cursor: offset + size < images.length ? cursorPrefix + (offset + size) : undefined,
  }
}

export default {
  name: 'revision-usage',
  inject: ['quickEditUI', 'quickUsage', 'api'],
  apply(ctx: InPageEdit) {
    const active = new Map<number, SessionUsage>()
    const refreshers = new WeakMap<QuickEditView, () => void>()

    ctx.on('quick-edit-ui/opened', (view) => {
      let watched: number | undefined
      const dispose = ctx.effect(() => {
        function release() {
          if (watched === undefined) return
          const entry = active.get(watched)
          if (entry && --entry.users === 0) {
            entry.lifetime.abort()
            active.delete(watched)
          }
        }
        function refresh() {
          const id = oldRevision(view)
          if (id === watched) return
          release()
          watched = id
          if (id === undefined) return
          const entry = active.get(id) ?? { users: 0, lifetime: new AbortController() }
          entry.users++
          active.set(id, entry)
        }
        refreshers.set(view, refresh)
        refresh()
        return () => {
          refreshers.delete(view)
          release()
        }
      })
      view.modal.on(view.modal.Event.Destroy, () => void dispose())
    })
    ctx.on('quick-edit-ui/conflict', (view) => refreshers.get(view)?.())

    const onUsageLoad = ctx.on as (event: 'quick-usage/load', listener: (payload: Load) => void) => () => void
    onUsageLoad.call(ctx, 'quick-usage/load', (payload) => {
      const id = payload.target.revision
      const session = id === undefined ? undefined : active.get(id)
      if (id === undefined || !session) return
      if (payload.kind === 'templates') {
        payload.load = async () => (await getUsage(ctx, id, session)).templates
      } else if (payload.kind === 'images') {
        payload.load = async () => (await getUsage(ctx, id, session)).images.map((filename) => ({
          ns: 6,
          title: `File:${filename}`,
        }))
      } else if (payload.kind === 'files') {
        payload.load = () => getFilePage(ctx, id, session, payload.cursor, payload.limit)
      }
    })
  },
}
