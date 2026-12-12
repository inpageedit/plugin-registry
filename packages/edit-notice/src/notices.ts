import type { InPageEdit } from '@inpageedit/core'

interface NoticeMessage {
  name: string
  missing?: boolean | ''
  content?: string
  '*'?: string
}

interface NoticeTarget {
  title: string
  ns: number
  oldid?: number
  section?: number | 'new'
}

type NoticeScope = 'namespace' | 'base' | 'page'

export function editNoticeKeys(title: string, ns: number, subpages: boolean) {
  const root = `editnotice-${ns}`
  const keys = new Map<string, NoticeScope>([[root, 'namespace']])
  const localTitle = (ns === 0 ? title : title.slice(title.indexOf(':') + 1)).replaceAll(' ', '_')
  if (subpages) {
    let key = root
    for (const part of localTitle.split('/')) {
      key += `-${part}`
      // Title::getEditNotices uses "base" for every level when subpages are enabled.
      keys.set(key, 'base')
    }
  } else {
    keys.set(`${root}-${localTitle.replaceAll('/', '-')}`, 'page')
  }
  return keys
}

function noticeClass(key: string) {
  // MediaWiki Sanitizer::escapeClass, applied to a string already prefixed with "mw-".
  return `mw-${key}`
    .replace(/[\x00-\x20!"#$%&'()*+,.\/:;<=>?@[\]^`{|}~\u00a0]/g, '_')
    .replace(/_+/g, '_')
    .replace(/_$/, '')
}

const metadataFallbackErrors = new Set(['unknown_action', 'badvalue', 'unrecognizedvalue'])

interface MetadataError {
  code?: string
  message?: string
  firstError?: { params?: { plaintext?: string }[] }
}

function isMissingVisualEditor(error: MetadataError | null) {
  if (error?.code === 'unknown_action') return true
  if (error?.code !== 'badvalue' && error?.code !== 'unrecognizedvalue') return false
  const params = error.firstError?.params
  const [parameter, value] = Array.isArray(params) ? params : []
  if (parameter || value) {
    return parameter?.plaintext === 'action' && value?.plaintext === 'visualeditor'
  }
  // Older APIs or proxies may still answer in the backwards-compatible format.
  return /\bparameter\s+["']action["']\s*:\s*["']?visualeditor\b/i.test(error.message ?? '')
}

function isEditNotice(key: string, html: string) {
  if (/^editnotice-\d+(?:-|$)/.test(key) || key === 'flaggedrevs_editnotice') return true
  // Hooks can use their own keys; only include other notices explicitly marked as edit notices.
  const fragment = document.createElement('template')
  fragment.innerHTML = html
  return !!fragment.content.querySelector('.mw-editnotice')
}

/** An empty native response is authoritative: it is not a reason to run another query. */
async function loadNative(ctx: InPageEdit, { title, oldid, section }: NoticeTarget, signal: AbortSignal) {
  const { data } = await ctx.api.get<{ visualeditor?: { notices?: Record<string, string> } }>({
    action: 'visualeditor',
    paction: 'metadata',
    errorformat: 'raw',
    page: title,
    ...(oldid === undefined ? {} : { oldid }),
    ...(section === undefined ? {} : { section }),
  }, { signal })
  const notices = data.visualeditor?.notices
  if (!notices || typeof notices !== 'object') return undefined
  return Object.entries(notices)
    .filter(([key, html]) => typeof html === 'string' && html.trim() && isEditNotice(key, html))
    .map(([, html]) => html)
    .join('\n')
}

interface AllMessagesResponse {
  query?: { allmessages?: NoticeMessage[] }
  continue?: { amfrom?: string; continue?: string }
}

async function getMessages(ctx: InPageEdit, keys: string[], signal: AbortSignal) {
  const messages = new Map<string, NoticeMessage>()
  // Stay within the ordinary API multivalue limit without assuming apihighlimits.
  for (let i = 0; i < keys.length; i += 50) {
    const ammessages = keys.slice(i, i + 50).join('|')
    const seen = new Set<string>()
    let next: AllMessagesResponse['continue']
    do {
      if (signal.aborted) return messages
      const params = { action: 'query', meta: 'allmessages', ammessages, ...next }
      // Preserve GET for normal pages; repeated long ancestor titles can make the URL too long.
      const isLong = new URLSearchParams(params).toString().length > 3_000
      const response = isLong
        ? await ctx.api.post<AllMessagesResponse>(params, { signal })
        : await ctx.api.get<AllMessagesResponse>(params, { signal })
      for (const message of response.data.query?.allmessages ?? []) {
        messages.set(message.name, message)
      }
      next = response.data.continue
      if (!next?.amfrom) break
      if (seen.has(next.amfrom)) throw new Error('Repeated allmessages continuation')
      seen.add(next.amfrom)
    } while (next)
  }
  return messages
}

async function loadFallback(ctx: InPageEdit, { title, ns }: NoticeTarget, signal: AbortSignal) {
  const keys = editNoticeKeys(title, ns, !!ctx.wiki.namespaces[ns]?.subpages)
  const messages = await getMessages(ctx, [...keys.keys()], signal)
  const blocks: string[] = []
  for (const [key, scope] of keys) {
    const message = messages.get(key)
    if (!message || (message.missing !== undefined && message.missing !== false)) continue
    const text = message.content ?? message['*'] ?? ''
    if (!text.trim()) continue
    blocks.push(`<div class="mw-editnotice mw-editnotice-${scope} ${noticeClass(key)}">\n${text}\n</div>`)
  }
  if (!blocks.length || signal.aborted) return ''

  // One fallback parse, with separate block contexts and the actual edit title as page context.
  const response = await ctx.api.post<{ parse?: { text?: string | { '*': string } } }>({
    action: 'parse',
    text: blocks.join('\n\n'),
    title,
    contentmodel: 'wikitext',
    prop: 'text',
    preview: true,
    disablelimitreport: true,
    disableeditsection: true,
    disabletoc: true,
  }, { signal })
  const parsed = response.data.parse?.text
  return typeof parsed === 'string' ? parsed : parsed?.['*'] ?? ''
}

export function createNoticeLoader(ctx: InPageEdit) {
  // Remember only the definitive missing-module response for this plugin/wiki
  // instance. Do not cache any page-specific content, absence, or temporary error.
  let metadataUnavailable = false

  return async (target: NoticeTarget, signal: AbortSignal) => {
    if (signal.aborted) return ''
    if (!metadataUnavailable) {
      try {
        const native = await loadNative(ctx, target, signal)
        if (native !== undefined) return native
      } catch (error) {
        const apiError = error as MetadataError | null
        if (signal.aborted || !metadataFallbackErrors.has(apiError?.code ?? '')) throw error
        if (isMissingVisualEditor(apiError)) metadataUnavailable = true
      }
    }

    return signal.aborted ? '' : loadFallback(ctx, target, signal)
  }
}
