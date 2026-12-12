const spaces = /[ _]+/g

export function categoryName(value: string, aliases: readonly string[]): string {
  let name = value.replace(spaces, ' ').trim()
  const colon = name.indexOf(':')
  if (colon >= 0 && aliases.includes(name.slice(0, colon).trim().toLowerCase())) {
    name = name.slice(colon + 1).trim()
  }
  if (!name || /[\u0000-\u001f\u007f#<>[\]|{}]/.test(name) || /^\.{1,2}(?:\/|$)/.test(name)) {
    return ''
  }
  if (new TextEncoder().encode(name).length > 255 || /(?:&#|&[a-z]+;|%[\da-f]{2})/i.test(name)) {
    return ''
  }
  return name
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
