/**
 * Registry v2, as read by the InPageEdit 1.0 plugin market.
 *
 * Copy of `packages/core/src/plugins/market/schema.ts` in inpageedit/inpageedit-next: that
 * file is the source of truth and is not exported by `@inpageedit/core` at runtime. Keep this copy
 * in step with it; the build validates every generated registry against it.
 */
import * as z from 'zod'

export const MARKET_REGISTRY_MANIFEST_VERSION = 2

const optionalString = z.string().nullish()

export const MarketPackageLoaderSchema = z.object({
  kind: z.enum(['autoload', 'module', 'umd', 'styles']).default('autoload'),
  entry: optionalString,
  styles: z.array(z.string()).nullish(),
  main_export: optionalString,
})

export const MarketNpmManifestSchema = z.object({
  entry: z.string(),
  styles: z.array(z.string()).nullish(),
})

export const MarketPackageSourceSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('npm'),
    package: z.string(),
    manifest: MarketNpmManifestSchema,
  }),
  z.object({ type: z.literal('files'), loader: MarketPackageLoaderSchema }),
])

export const MarketPackageSchema = z.object({
  id: z.string(),
  name: z.string(),
  version: z.string(),
  description: optionalString,
  author: optionalString,
  /** Names from package.json `contributors`, without the author */
  contributors: z.array(z.string()).nullish(),
  license: optionalString,
  homepage: optionalString,
  repository: optionalString,
  /** The rendered README page, relative to `base_url`; its raw HTML is disabled at build time */
  readme: optionalString,
  /** The first of `categories`; released 1.0.x cores read only this */
  category: optionalString,
  categories: z.array(z.string()).nullish(),
  /** Localized `name` / `description`, keyed by locale code */
  i18n: z
    .record(z.string(), z.object({ name: optionalString, description: optionalString }))
    .nullish(),
  verified: z.boolean().nullish(),
  insecure: z.boolean().nullish(),
  deprecated: z.boolean().nullish(),
  downloads: z.number().nullish(),
  package_name: optionalString,
  peer_dependencies: z.record(z.string(), z.string()).nullish(),
  source: MarketPackageSourceSchema,
})

export const MarketRegistrySchema = z.object({
  manifest_version: z.literal(MARKET_REGISTRY_MANIFEST_VERSION),
  name: z.string(),
  base_url: z.string().default('./'),
  homepage: optionalString,
  generated_at: optionalString,
  maintainers: z
    .array(z.object({ name: z.string(), email: optionalString, url: optionalString }))
    .nullish(),
  repository: z.object({ type: z.string(), url: z.string() }).nullish(),
  packages: z.array(MarketPackageSchema),
})

export type MarketPackageLoader = z.input<typeof MarketPackageLoaderSchema>
export type MarketPackage = z.input<typeof MarketPackageSchema>
export type MarketRegistry = z.input<typeof MarketRegistrySchema>
