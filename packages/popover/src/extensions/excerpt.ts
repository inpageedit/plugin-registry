/**
 * Plain text and lead image straight from wikitext, for wikis without TextExtracts / PageImages.
 * An approximation by design: inline templates are reduced to their last unnamed argument.
 */

export interface SourceOptions {
  /** Names of the File and Category namespaces, aliases included */
  fileNamespaces: string[]
  categoryNamespaces: string[]
  /** Language variants to pick from `-{zh-hans:…;zh-hant:…}-`, best first */
  variants?: string[]
  /** Aliases of the `thumb` image option */
  thumbAliases?: string[]
}

export const EXCERPT_LENGTH = 200

export function truncate(text: string, max = EXCERPT_LENGTH): string {
  const chars = [...text.replace(/\s+/g, ' ').trim()]
  return chars.length > max ? `${chars.slice(0, max).join('').trimEnd()}…` : chars.join('')
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** Namespace names as written in wikitext: spaces and underscores are the same */
const namesPattern = (names: string[]) =>
  names.map((name) => escapeRegExp(name).replace(/[ _]/g, '[ _]')).join('|')

/** Replace until nothing changes, which resolves nested brackets from the inside out */
function replaceAll(text: string, pattern: RegExp, replacer: (...args: string[]) => string) {
  for (let previous; previous !== text;) {
    previous = text
    text = text.replace(pattern, replacer)
  }
  return text
}

function pickVariant(markup: string, variants: string[]): string {
  const body = markup.slice(markup.indexOf('|') + 1)
  const rules = new Map<string, string>()
  for (const part of body.split(';')) {
    const [, code, text] = /^\s*([a-z-]+)\s*:([\s\S]*)$/i.exec(part) ?? []
    if (code) rules.set(code.toLowerCase(), text.trim())
  }
  if (!rules.size) return body
  const match = variants.find((v) => rules.has(v.toLowerCase()))
  return match ? rules.get(match.toLowerCase())! : [...rules.values()][0]
}

// What a template leaves is wrapped in these until every template is resolved, so that a line made
// of nothing but templates (infoboxes, notices) can be told from `{{lang|en|X}} is …`
const OPEN = '\u0001'
const CLOSE = '\u0002'
const GONE = '\u0003'

export function excerptFromSource(source: string, options: SourceOptions): string {
  const media = namesPattern([...options.fileNamespaces, ...options.categoryNamespaces])
  let text = source
    .replace(/[\u0001-\u0003]/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<ref\b[^<>]*\/>/gi, '')
    .replace(/<(ref|gallery|math|style|syntaxhighlight)\b[^<>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/-\{([^{}]*)\}-/g, (_, markup) => pickVariant(markup, options.variants ?? []))

  // Links before templates: the pipe of a link would split a template's arguments
  text = replaceAll(
    text,
    new RegExp(
      `\\[\\[\\s*(?:${media})\\s*:[^\\[\\]]*\\]\\]|\\[\\[(?:[^\\[\\]|]*\\|)?([^\\[\\]]*)\\]\\]`,
      'gi',
    ),
    (_, label) => label ?? '',
  )
  text = replaceAll(text, /\{\{([^{}]*)\}\}/g, (_, body) => {
    const args = body
      .split('|')
      .slice(1)
      .filter((arg) => !arg.includes('='))
    return OPEN + (body.includes('\n') ? '' : (args.at(-1)?.trim() ?? '')) + CLOSE
  })
  text = text
    .split('\n')
    .map((line) => {
      const rest = replaceAll(line, /\u0001[^\u0001\u0002]*\u0002/g, () => GONE)
      return rest.includes(GONE) && !rest.replaceAll(GONE, '').trim() ? '' : line
    })
    .join('\n')
    .replace(/[\u0001-\u0003]/g, '')

  return truncate(
    text
      .replace(/^[ \t:]*\{\|[\s\S]*?^[ \t]*\|\}/gm, '')
      .replace(/\[(?:https?:)?\/\/\S+ ?([^\]]*)\]/g, '$1')
      .replace(/<[^<>]*>/g, '')
      .replace(/'{2,}/g, '')
      .replace(/__[A-Z]+__/g, '')
      // Headings, lists and indented notes: the excerpt is the first prose
      .replace(/^[=*#:;].*$/gm, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/[（(][\s，,；;、]*[)）]/g, ''),
  )
}

/** File name of the lead image: an infobox's bare file name, else a thumbnail or a large image. */
export function imageFromSource(source: string, options: SourceOptions): string | undefined {
  const text = source.replace(/<!--[\s\S]*?-->/g, '')
  const bare = /=[ \t]*([^|=\n[\]{}<>:]+\.(?:png|jpe?g|webp|gif|svg))[ \t]*(?=\n|\||\}|<|$)/i.exec(
    text,
  )
  if (bare) return bare[1].trim()

  const files = new RegExp(
    `\\[\\[\\s*(?:${namesPattern(options.fileNamespaces)})\\s*:([^\\[\\]|]+)((?:\\|(?:[^\\[\\]]|\\[\\[[^\\[\\]]*\\]\\])*)?)\\]\\]`,
    'gi',
  )
  const thumb = new Set(['thumb', 'thumbnail', ...(options.thumbAliases ?? [])])
  for (const [, name, params] of text.matchAll(files)) {
    if (!/\.(?:png|jpe?g|webp|gif|svg)\s*$/i.test(name)) continue
    const args = params.split('|').map((arg) => arg.trim())
    const large = args.some((arg) => {
      const size = /^(\d*)(?:x(\d+))?\s*px$/.exec(arg)
      return size && Math.max(Number(size[1]), Number(size[2] ?? 0)) >= 200
    })
    if (large || args.some((arg) => thumb.has(arg.split('=')[0]))) return name.trim()
  }
  return undefined
}
