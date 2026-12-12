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
