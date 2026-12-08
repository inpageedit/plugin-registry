/**
 * Registry v2, as read by the InPageEdit 1.0 plugin store.
 *
 * Copy of `packages/core/src/plugins/plugin-store/schema.ts` in inpageedit/inpageedit-next: that
 * file is the source of truth and is not exported by `@inpageedit/core` at runtime. Keep this copy
 * in step with it; the build validates every generated registry against it.
 */
import * as z from 'zod'

export const PLUGIN_STORE_REGISTRY_MANIFEST_VERSION = 2

const optionalString = z.string().nullish()

export const PluginStorePackageLoaderSchema = z.object({
  kind: z.enum(['autoload', 'module', 'umd', 'styles']).default('autoload'),
  entry: optionalString,
  styles: z.array(z.string()).nullish(),
  main_export: optionalString,
})

export const PluginStoreNpmManifestSchema = z.object({
  entry: z.string(),
  styles: z.array(z.string()).nullish(),
})

export const PluginStorePackageSourceSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('npm'),
    package: z.string(),
    manifest: PluginStoreNpmManifestSchema,
  }),
  z.object({ type: z.literal('files'), loader: PluginStorePackageLoaderSchema }),
])

export const PluginStorePackageSchema = z.object({
  id: z.string(),
  name: z.string(),
  version: z.string(),
  description: optionalString,
  author: optionalString,
  license: optionalString,
  homepage: optionalString,
  repository: optionalString,
  category: optionalString,
  verified: z.boolean().nullish(),
  insecure: z.boolean().nullish(),
  deprecated: z.boolean().nullish(),
  downloads: z.number().nullish(),
  package_name: optionalString,
  peer_dependencies: z.record(z.string(), z.string()).nullish(),
  source: PluginStorePackageSourceSchema,
})

export const PluginStoreRegistrySchema = z.object({
  manifest_version: z.literal(PLUGIN_STORE_REGISTRY_MANIFEST_VERSION),
  name: z.string(),
  base_url: z.string().default('./'),
  homepage: optionalString,
  generated_at: optionalString,
  maintainers: z
    .array(z.object({ name: z.string(), email: optionalString, url: optionalString }))
    .nullish(),
  repository: z.object({ type: z.string(), url: z.string() }).nullish(),
  packages: z.array(PluginStorePackageSchema),
})

export type PluginStorePackageLoader = z.input<typeof PluginStorePackageLoaderSchema>
export type PluginStorePackage = z.input<typeof PluginStorePackageSchema>
export type PluginStoreRegistry = z.input<typeof PluginStoreRegistrySchema>
