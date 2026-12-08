#!/usr/bin/env tsx

/**
 * Build every plugin in packages/ and emit the v2 registry (InPageEdit 1.0):
 *
 *   dist/registry.v2.json
 *   dist/v2/<id>/...        plugin files, `base_url: "./v2/"`
 *
 * The v1 registry (0.19) is built from the `v1` branch; CI puts both into the `dist` branch.
 * Nothing here may write outside dist/v2/ except registry.v2.json, or it would overwrite v1 files.
 */
import { resolve, join } from 'node:path'
import { readdir, mkdir, copyFile, readFile, cp, stat, writeFile } from 'node:fs/promises'
import { DIST_DIR, run, ROOT_DIR } from './utils/index.js'
import { PluginStoreRegistrySchema, type PluginStorePackage } from './utils/PluginStoreSchema.js'

const PKGS_DIR = resolve(ROOT_DIR, 'packages')
const REGISTRY_TEMPLATE = resolve(ROOT_DIR, 'registry-templates/v2/registry.v2.json')
const REGISTRY_OUTPUT = resolve(DIST_DIR, 'registry.v2.json')
/** Must match `base_url` of the template */
const FILES_DIR = resolve(DIST_DIR, 'v2')

interface PackageJson {
  name: string
  version?: string
  description?: string
  author?: string | { name?: string }
  license?: string
  homepage?: string
  repository?: string | { url?: string }
  files?: string[]
  peerDependencies?: Record<string, string>
  $ipe?: {
    name?: string
    description?: string
    categories?: string[]
    loader?: {
      kind: 'autoload' | 'module' | 'umd' | 'styles'
      entry?: string | null
      styles?: string[]
      main_export?: string | null
    }
  }
}

async function readPackageJson(id: string): Promise<PackageJson> {
  return JSON.parse(await readFile(join(PKGS_DIR, id, 'package.json'), 'utf-8'))
}

/** Plugin directories: every packages/<id> with a package.json, except _-prefixed ones. */
async function getPackageIds() {
  const ids: string[] = []
  for (const entry of await readdir(PKGS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('_')) continue
    const exists = await stat(join(PKGS_DIR, entry.name, 'package.json')).then(
      () => true,
      () => false
    )
    if (exists) ids.push(entry.name)
  }
  return ids.sort()
}

function loaderFiles(pkg: PackageJson) {
  const loader = pkg.$ipe?.loader
  return [...(loader?.entry ? [loader.entry] : []), ...(loader?.styles ?? [])]
}

async function validateLoaderFiles(id: string, pkg: PackageJson) {
  if (!pkg.$ipe?.loader) throw new Error(`Package ${id} has no $ipe.loader`)
  if (!pkg.peerDependencies?.['@inpageedit/core'] && !pkg.peerDependencies?.['@inpageedit/engine']) {
    throw new Error(`Package ${id} declares no peerDependencies on @inpageedit/core or /engine`)
  }
  for (const file of loaderFiles(pkg)) {
    await stat(join(PKGS_DIR, id, file)).catch(() => {
      throw new Error(`Package ${id} is missing ${file}`)
    })
  }
}

async function copyPackageFiles(id: string, pkg: PackageJson) {
  const src = join(PKGS_DIR, id)
  const dest = join(FILES_DIR, id)
  await mkdir(dest, { recursive: true })
  await copyFile(join(src, 'package.json'), join(dest, 'package.json'))
  for (const file of pkg.files || ['dist']) {
    await cp(join(src, file), join(dest, file), { recursive: true })
  }
}

function toRegistryPackage(id: string, pkg: PackageJson): PluginStorePackage {
  const ipe = pkg.$ipe!
  const loader = ipe.loader!
  const prefix = (path: string) => `${id}/${path}`
  return {
    id,
    name: ipe.name || pkg.name || id,
    package_name: pkg.name,
    version: pkg.version || '0.0.0',
    description: ipe.description || pkg.description || null,
    author: typeof pkg.author === 'string' ? pkg.author : pkg.author?.name || null,
    license: pkg.license || null,
    homepage: pkg.homepage || null,
    repository: typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url || null,
    category: ipe.categories?.[0] || null,
    verified: true,
    peer_dependencies: pkg.peerDependencies || null,
    source: {
      type: 'files',
      loader: {
        kind: loader.kind,
        entry: loader.entry ? prefix(loader.entry) : null,
        styles: (loader.styles || []).map(prefix),
        main_export: loader.main_export || null,
      },
    },
  }
}

async function generateRegistry(packages: Map<string, PackageJson>) {
  const registry = JSON.parse(await readFile(REGISTRY_TEMPLATE, 'utf-8'))
  registry.generated_at = new Date().toISOString()
  registry.packages = [...packages].map(([id, pkg]) => toRegistryPackage(id, pkg))
  // Fail the build rather than publish a registry the store rejects as a whole
  PluginStoreRegistrySchema.parse(registry)
  await writeFile(REGISTRY_OUTPUT, JSON.stringify(registry, null, 2) + '\n', 'utf-8')
  consola.success(`${REGISTRY_OUTPUT} written with ${registry.packages.length} packages`)
}

async function main() {
  const ids = await getPackageIds()
  const packages = new Map<string, PackageJson>()
  for (const id of ids) packages.set(id, await readPackageJson(id))
  consola.info(`Found ${ids.length} packages: ${ids.join(', ')}`)

  await run('pnpm', [...[...packages.values()].flatMap((pkg) => ['--filter', pkg.name]), 'build'])

  for (const [id, pkg] of packages) {
    await validateLoaderFiles(id, pkg)
    await copyPackageFiles(id, pkg)
    consola.success(`  ${id}`)
  }
  await generateRegistry(packages)
}

main().catch((err) => {
  consola.error(err)
  process.exitCode = 1
})
