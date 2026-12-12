export interface CategoryTitle {
  key: string
  text: string
}

export type CategoryOperation = 'add' | 'move' | 'remove'
export type NormalizeCategory = (value: string) => CategoryTitle | undefined

const categoryLink = /^([\t ]*)\[\[[\t ]*([^\[\]|\r\n]+?)(\|[^\[\]\r\n]*)?\]\]([\t ]*)(\r?)$/gm

export interface Patch {
  text: string
  before: string
  after: string
}

/**
 * Only rewrite a single standalone source link. The caller must verify the
 * rendered category membership in MediaWiki before offering the result.
 */
export function planCategoryPatch(text: string, operation: CategoryOperation, source: CategoryTitle,
  target: CategoryTitle | undefined, normalize: NormalizeCategory): Patch | undefined {
  const link = (title: CategoryTitle, sortkey = '') => `[[${title.text}${sortkey}]]`
  if (operation === 'add') {
    if (!target) return
    const newline = text.includes('\r\n') ? '\r\n' : '\n'
    const separator = text === '' || text.endsWith('\n') ? '' : newline
    const after = link(target)
    return { text: text + separator + after + newline, before: '', after }
  }
  const matches = [...text.matchAll(categoryLink)].filter((match) => normalize(match[2].trim())?.key === source.key)
  if (matches.length !== 1) return
  const [raw, indent, , sortkey, trailing, cr] = matches[0]
  const offset = matches[0].index!
  if (operation === 'remove') {
    const end = offset + raw.length
    return { text: text.slice(0, offset) + text.slice(end + (text[end] === '\n' ? 1 : 0)), before: raw.trim(), after: '' }
  }
  if (!target || target.key === source.key) return
  const after = link(target, sortkey)
  return { text: text.slice(0, offset) + indent + after + trailing + cr + text.slice(offset + raw.length),
    before: raw.trim(), after }
}

export function expectedCategories(before: ReadonlySet<string>, operation: CategoryOperation,
  source: CategoryTitle, target?: CategoryTitle): Set<string> | undefined {
  if (!before.has(source.key)) return
  if (operation !== 'remove' && (!target || before.has(target.key))) return
  const expected = new Set(before)
  if (operation !== 'add') expected.delete(source.key)
  if (operation !== 'remove' && target) expected.add(target.key)
  return expected
}

export function sameCategories(expected: ReadonlySet<string>, actual: ReadonlySet<string>): boolean {
  return expected.size === actual.size && [...expected].every((category) => actual.has(category))
}
