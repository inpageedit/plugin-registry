const spaces = /[ _]+/g

function categoryPrefixEnd(value: string, aliases: readonly string[]): number {
  const colon = value.indexOf(':')
  return colon >= 0 &&
    aliases.includes(value.slice(0, colon).replace(spaces, ' ').trim().toLowerCase())
    ? colon + 1
    : 0
}

export function categoryName(value: string, aliases: readonly string[]): string {
  const name = value.slice(categoryPrefixEnd(value, aliases)).replace(spaces, ' ').trim()
  if (!name || /[\u0000-\u001f\u007f#<>[\]|{}]/.test(name) || /^\.{1,2}(?:\/|$)/.test(name)) {
    return ''
  }
  if (new TextEncoder().encode(name).length > 255 || /(?:&#|&[a-z]+;|%[\da-f]{2})/i.test(name)) {
    return ''
  }
  return name
}

export function categorySearch(value: string, aliases: readonly string[]) {
  const end = categoryPrefixEnd(value, aliases)
  const prefix = end ? value.slice(0, end) + (value.slice(end).match(/^\s*/)?.[0] ?? '') : ''
  // The datalist also filters by the typed value; keep a recognized prefix on its options.
  return { term: categoryName(value, aliases), prefix }
}

export function canAddCategories(state: {
  status: string
  retryable: boolean
  overwrite?: boolean | string
}): boolean {
  return (
    !state.overwrite &&
    (state.status === 'queued' ||
      state.status === 'paused' ||
      (state.status === 'error' && state.retryable))
  )
}

export function categoryKey(name: string, firstLetter: boolean): string {
  if (!firstLetter) return name
  const [first] = name
  return first ? first.toUpperCase() + name.slice(first.length) : name
}

export function appendCategories(
  source: string,
  names: readonly string[],
  aliases: readonly string[],
  firstLetter: boolean
): string {
  const existing = new Set<string>()
  const visible = source.replace(
    /<!--[\s\S]*?-->|<(nowiki|pre|source|syntaxhighlight)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
    ''
  )
  for (const [, prefix, title] of visible.matchAll(
    /\[\[\s*([^:\[\]\n|]+):([^\[\]\n|]+)(?:\|[^\[\]\n]*)?\]\]/g
  )) {
    if (!aliases.includes(prefix.replace(spaces, ' ').trim().toLowerCase())) continue
    existing.add(categoryKey(categoryName(title, []), firstLetter))
  }
  const added: string[] = []
  for (const title of names) {
    const name = categoryName(title, [])
    if (!name) continue
    const key = categoryKey(name, firstLetter)
    if (existing.has(key)) continue
    existing.add(key)
    added.push(`[[Category:${name}]]`)
  }
  if (!added.length) return source
  return source + (source && !source.endsWith('\n') ? '\n' : '') + added.join('\n')
}
