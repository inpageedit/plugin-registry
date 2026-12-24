#!/usr/bin/env tsx

/**
 * Check a built dist/: registry.v2.json passes the store's schema and every file it references
 * exists. Usage: tsx scripts/validate.ts [distDir]
 */
import { resolve, dirname } from 'node:path'
import { readFile, stat } from 'node:fs/promises'
import { DIST_DIR } from './utils/index.js'
import { MarketRegistrySchema } from './utils/MarketSchema.js'

async function main() {
  const dist = resolve(process.argv[2] || DIST_DIR)
  const registryPath = resolve(dist, 'registry.v2.json')
  const registry = MarketRegistrySchema.parse(JSON.parse(await readFile(registryPath, 'utf-8')))
  const base = resolve(dirname(registryPath), registry.base_url)
  const missing: string[] = []
  for (const pkg of registry.packages) {
    if (pkg.source.type !== 'files') continue
    const { entry, styles } = pkg.source.loader
    for (const file of [...(entry ? [entry] : []), ...(styles ?? []), ...(pkg.readme ? [pkg.readme] : [])]) {
      if (!(await stat(resolve(base, file)).catch(() => null))) missing.push(`${pkg.id}: ${file}`)
    }
  }
  if (missing.length) throw new Error(`Missing files:\n  ${missing.join('\n  ')}`)
  consola.success(`${registryPath}: valid, ${registry.packages.length} packages, all files present`)
}

main().catch((err) => {
  consola.error(err)
  process.exitCode = 1
})
