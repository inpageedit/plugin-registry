#!/usr/bin/env tsx

/**
 * Build the dist branch:
 *
 *   public/                 copied as is
 *   legacy-v1 branch        the frozen InPageEdit 0.19 files, extracted as is:
 *     registry.v1.json      `base_url: "./legacy-v1/"`
 *     legacy-v1/<id>/...    v1 plugin builds, never rebuilt
 *     i18n/                 0.19 UI strings; 0.19 reads /i18n/index.json at a fixed URL
 *   dist/registry.v2.json   built from packages/ for InPageEdit 1.0
 *   dist/v2/<id>/...        plugin files, `base_url: "./v2/"`
 *   dist/v2/<id>/index.html its rendered README.md, if it has one
 *
 * Keep v2 files under v2/: 0.19 caches registry.v1.json for a day, and an old copy still resolves
 * plugin files at the root. Serving 1.0 plugins there would load them into 0.19.
 *
 * The legacy branch is fetched from the upstream URL, not `origin`: a fork's origin lacks it. A
 * failed fetch fails the build, so a deploy never drops the 0.19 files.
 */
import { resolve, join } from "node:path";
import {
  readdir,
  mkdir,
  copyFile,
  readFile,
  cp,
  stat,
  writeFile,
} from "node:fs/promises";
import { DIST_DIR, run, ROOT_DIR } from "./utils/index.js";
import {
  MarketRegistrySchema,
  type MarketPackage,
} from "./utils/MarketSchema.js";
import { contributorNames, personName } from "./utils/people.js";
import { sortPackageIds } from "./utils/order.js";
import { buildReadme } from "./readme/render.js";

const PKGS_DIR = resolve(ROOT_DIR, "packages");
const REGISTRY_TEMPLATE = resolve(
  ROOT_DIR,
  "registry-templates/v2/registry.v2.json",
);
const VERIFIED_LIST = resolve(ROOT_DIR, "verified.txt");
const REGISTRY_OUTPUT = resolve(DIST_DIR, "registry.v2.json");
/** Must match `base_url` of the template */
const FILES_DIR = resolve(DIST_DIR, "v2");
const LEGACY_REPO = "https://github.com/inpageedit/plugin-registry.git";
const LEGACY_BRANCH = "legacy-v1";

interface PackageJson {
  name: string;
  version?: string;
  description?: string;
  author?: string | { name?: string };
  contributors?: (string | { name?: string })[];
  license?: string;
  homepage?: string;
  repository?: string | { url?: string };
  files?: string[];
  peerDependencies?: Record<string, string>;
  $ipe?: {
    name?: string;
    description?: string;
    categories?: string[];
    i18n?: Record<string, { name?: string; description?: string }>;
    loader?: {
      kind: "autoload" | "module" | "umd" | "styles";
      entry?: string | null;
      styles?: string[];
      main_export?: string | null;
    };
  };
}

async function readPackageJson(id: string): Promise<PackageJson> {
  return JSON.parse(
    await readFile(join(PKGS_DIR, id, "package.json"), "utf-8"),
  );
}

/** Plugin directories: every packages/<id> with a package.json, except _-prefixed ones. */
async function getPackageIds() {
  const ids: string[] = [];
  for (const entry of await readdir(PKGS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
    const exists = await stat(join(PKGS_DIR, entry.name, "package.json")).then(
      () => true,
      () => false,
    );
    if (exists) ids.push(entry.name);
  }
  return sortPackageIds(ids);
}

function loaderFiles(pkg: PackageJson) {
  const loader = pkg.$ipe?.loader;
  return [...(loader?.entry ? [loader.entry] : []), ...(loader?.styles ?? [])];
}

async function validateLoaderFiles(id: string, pkg: PackageJson) {
  if (!pkg.$ipe?.loader) throw new Error(`Package ${id} has no $ipe.loader`);
  if (
    !pkg.peerDependencies?.["@inpageedit/core"] &&
    !pkg.peerDependencies?.["@inpageedit/engine"]
  ) {
    throw new Error(
      `Package ${id} declares no peerDependencies on @inpageedit/core or /engine`,
    );
  }
  for (const file of loaderFiles(pkg)) {
    await stat(join(PKGS_DIR, id, file)).catch(() => {
      throw new Error(`Package ${id} is missing ${file}`);
    });
  }
}

async function copyPackageFiles(id: string, pkg: PackageJson) {
  const src = join(PKGS_DIR, id);
  const dest = join(FILES_DIR, id);
  await mkdir(dest, { recursive: true });
  await copyFile(join(src, "package.json"), join(dest, "package.json"));
  for (const file of pkg.files || ["dist"]) {
    await cp(join(src, file), join(dest, file), { recursive: true });
  }
}

function toRegistryPackage(
  id: string,
  pkg: PackageJson,
  verified: Set<string>,
  readme?: string,
): MarketPackage {
  const ipe = pkg.$ipe!;
  const loader = ipe.loader!;
  const prefix = (path: string) => `${id}/${path}`;
  return {
    id,
    name: ipe.name || pkg.name || id,
    package_name: pkg.name,
    version: pkg.version || "0.0.0",
    description: ipe.description || pkg.description || null,
    author: personName(pkg.author) || null,
    contributors: contributorNames(pkg),
    license: pkg.license || null,
    homepage: pkg.homepage || null,
    repository:
      typeof pkg.repository === "string"
        ? pkg.repository
        : pkg.repository?.url || null,
    readme: readme && `${id}/${readme}`,
    // `category` is the first of `categories`: released 1.0.x cores read only `category`
    category: ipe.categories?.[0] || null,
    categories: ipe.categories?.length ? ipe.categories : undefined,
    i18n: ipe.i18n && Object.keys(ipe.i18n).length ? ipe.i18n : undefined,
    verified: verified.has(id),
    peer_dependencies: pkg.peerDependencies || null,
    source: {
      type: "files",
      loader: {
        kind: loader.kind,
        entry: loader.entry ? prefix(loader.entry) : null,
        styles: (loader.styles || []).map(prefix),
        main_export: loader.main_export || null,
      },
    },
  };
}

/**
 * Ids in `verified.txt`: the plugins the maintainers vouch for. A listed id with no package fails
 * the build, so a rename or removal cannot silently drop or keep a badge.
 */
async function readVerified(
  packages: Map<string, PackageJson>,
): Promise<Set<string>> {
  const ids = (await readFile(VERIFIED_LIST, "utf-8"))
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
  const unknown = ids.filter((id) => !packages.has(id));
  if (unknown.length)
    throw new Error(
      `verified.txt lists unknown plugins: ${unknown.join(", ")}`,
    );
  return new Set(ids);
}

async function generateRegistry(
  packages: Map<string, PackageJson>,
  verified: Set<string>,
  readmes: Map<string, string | undefined>,
) {
  const registry = JSON.parse(await readFile(REGISTRY_TEMPLATE, "utf-8"));
  registry.generated_at = new Date().toISOString();
  registry.packages = [...packages].map(([id, pkg]) =>
    toRegistryPackage(id, pkg, verified, readmes.get(id)),
  );
  // Fail the build rather than publish a registry the store rejects as a whole
  MarketRegistrySchema.parse(registry);
  await writeFile(
    REGISTRY_OUTPUT,
    JSON.stringify(registry, null, 2) + "\n",
    "utf-8",
  );
  consola.success(
    `${REGISTRY_OUTPUT} written with ${registry.packages.length} packages`,
  );
}

/** Extract the frozen 0.19 files; `git archive` honours the branch's export-ignore (its README). */
async function extractLegacyFiles() {
  await run("git", ["fetch", "--depth=1", LEGACY_REPO, LEGACY_BRANCH]);
  await run("git", [
    "archive",
    "FETCH_HEAD",
    "|",
    "tar",
    "-x",
    "-C",
    JSON.stringify(DIST_DIR),
  ]);
}

async function main() {
  const ids = await getPackageIds();
  const packages = new Map<string, PackageJson>();
  for (const id of ids) packages.set(id, await readPackageJson(id));
  const verified = await readVerified(packages);
  consola.info(`Found ${ids.length} packages: ${ids.join(", ")}`);

  await run("pnpm", [
    ...[...packages.values()].flatMap((pkg) => ["--filter", pkg.name]),
    "build",
  ]);

  await cp(resolve(ROOT_DIR, "public"), DIST_DIR, { recursive: true });
  await extractLegacyFiles();

  const readmes = new Map<string, string | undefined>();
  for (const [id, pkg] of packages) {
    await validateLoaderFiles(id, pkg);
    await copyPackageFiles(id, pkg);
    readmes.set(
      id,
      await buildReadme(
        id,
        pkg,
        join(PKGS_DIR, id),
        join(FILES_DIR, id),
        verified.has(id),
      ),
    );
    consola.success(`  ${id}`);
  }
  await generateRegistry(packages, verified, readmes);
}

main().catch((err) => {
  consola.error(err);
  process.exitCode = 1;
});
