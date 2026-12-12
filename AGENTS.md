# AGENTS.md

The official InPageEdit plugin registry: each directory in `packages/` is one plugin, built into `dist/` and served as `registry.v2.json`. Setup, commands, plugin configuration and the registry fields are in `README.md`.

## Writing plugin code

Before writing or changing a plugin, read the skills shipped with `@inpageedit/core`:

1. `node_modules/@inpageedit/core/skills/inpageedit/SKILL.md`: the rules, pitfalls and the 0.19 → 1.0 corrections. IPE 1.0's plugin API differs from 0.19 and from most examples online.
2. `node_modules/@inpageedit/core/skills/inpageedit-cheatsheet/SKILL.md`: exact names and signatures, when you need one.

Rules specific to this repository:

- A plugin's directory name is its permanent id (registry entry id, `v2/<id>/` path, users' install key `<registry>#<id>`): never rename a published plugin's directory.
- Import from `@inpageedit/core` with `import type` only; a value import bundles all of core into the plugin.
- Put UI strings in `src/locales/*.json` (`en.json` is the source) and register them with `ctx.i18n.define()`. Ship at least `en` and `zh-hans`; other languages are up to the author.
- The verified badge comes from `verified.txt`, which only maintainers edit. Do not add a new plugin to it in its own pull request.
- Verify with `pnpm typecheck` and `pnpm build` (the build validates every `package.json#$ipe`).

## Reviewing pull requests

Review against the store requirements (https://www.ipe.wiki/plugins/thirdparty/contributing) and the rules above. The bar is a plugin that is safe for users and wikis and works on its main path, not core-level polish. Think about what real users will hit, not every case a fixture can construct.

Block a merge only for:

- a broken rule in this file, or a `$ipe` / build failure;
- unsafe wiki writes: no preview and explicit confirmation before batch writes, missing token or `assert=user`, automatic retries, parallel writes (MediaWiki's API etiquette asks for serial requests), or silent data loss;
- a main-path bug: the feature does not work, or breaks Quick Edit or other plugins;
- security: unsanitized HTML from the API or the user, `eval`, loading remote code (`code-mirror` is a standing exception: it loads the CodeMirror build by bhsd, a MediaWiki contributor);
- use of IPE internals that are not public API.

Do not raise:

- rare edge cases ordinary users won't hit; wait for a real report;
- browsers without Baseline features: IPE targets Baseline, and core itself uses `:has()`, Popover and the like;
- layouts, skins or browsers you could not reproduce, and style preferences.

Give all findings in one review, each marked blocking or optional; optional ones never hold a merge, and later rounds only check the blocking fixes. When a change needs round after round of patches, suggest a simpler approach instead of the next patch.
