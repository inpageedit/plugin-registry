import type { InPageEdit } from '@inpageedit/core'

const SIZE = 50

/** Remember what `load` answers, so that hovering a link again asks for nothing. */
export function cached<Query, Data>(ctx: InPageEdit, load: (query: Query) => Promise<Data>) {
  const entries = new Map<string, Promise<Data>>()
  ctx.on('quick-edit/submitted', () => entries.clear())
  ctx.on('clear-cache', () => entries.clear())
  return (query: Query): Promise<Data> => {
    const key = JSON.stringify(query)
    const known = entries.get(key)
    if (known) return known
    const data = load(query)
    entries.set(key, data)
    data.catch(() => entries.delete(key))
    if (entries.size > SIZE) entries.delete(entries.keys().next().value!)
    return data
  }
}
