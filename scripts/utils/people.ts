type Person = string | { name?: string }

/** Name of an npm person: `{ name }`, or a string such as `Name <email> (url)`. */
export function personName(person: Person | undefined): string | undefined {
  const raw = typeof person === 'string' ? person : person?.name
  return raw?.replace(/\s*(<[^>]*>|\([^)]*\))\s*/g, ' ').trim() || undefined
}

/** Contributors' names without the author, each once (case-insensitive). */
export function contributorNames(pkg: { author?: Person; contributors?: Person[] }) {
  const seen = new Set([personName(pkg.author)?.toLowerCase()])
  const names: string[] = []
  for (const person of pkg.contributors ?? []) {
    const name = personName(person)
    if (!name || seen.has(name.toLowerCase())) continue
    seen.add(name.toLowerCase())
    names.push(name)
  }
  return names.length ? names : undefined
}
