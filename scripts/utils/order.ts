import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

/** One plugin id or `*` pattern per line, plus at most one REST; `#` starts a comment. */
export const PACKAGE_ORDER_FILE = resolve(import.meta.dirname, '../../package-order.txt')

/** Stands for every plugin no other line matches. `%` never occurs in a package name. */
export const REST = '%ANY_PACKAGE_ELSE%'

function matcher(pattern: string) {
  const source = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')
  const re = new RegExp(`^${source}$`)
  return (id: string) => re.test(id)
}

/**
 * Order plugin ids for the registry as package-order.txt says, line by line. Each line takes the
 * ids it matches that no earlier line took; REST takes the ids no other line matches, wherever it
 * stands (at the end when the file has none). The ids one line takes sort alphabetically.
 * The market lists plugins in registry order, so this is what users see.
 * Imported by vite.config.ts too: keep this file free of the consola global from ./index.js.
 */
export async function sortPackageIds(ids: string[]): Promise<string[]> {
  const lines = (await readFile(PACKAGE_ORDER_FILE, 'utf-8'))
    .split('\n')
    .map((line) => line.replace(/#.*/, '').trim())
    .filter(Boolean)
  if (lines.filter((line) => line === REST).length > 1) {
    throw new Error(`${PACKAGE_ORDER_FILE} has more than one "${REST}"`)
  }

  const sorted = [...ids].sort()
  const taken = new Set<string>()
  const groups = new Map<string, string[]>()
  for (const line of lines) {
    if (line === REST) continue
    const found = sorted.filter((id) => !taken.has(id) && matcher(line)(id))
    // A typo, a removed plugin or a repeated line would silently drop out of the order: fail
    if (!found.length) {
      throw new Error(`${PACKAGE_ORDER_FILE}: "${line}" matches no package an earlier line left`)
    }
    found.forEach((id) => taken.add(id))
    groups.set(line, found)
  }
  groups.set(
    REST,
    sorted.filter((id) => !taken.has(id))
  )

  return [...(lines.includes(REST) ? lines : [...lines, REST])].flatMap((line) => groups.get(line)!)
}
