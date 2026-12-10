# legacy-v1: frozen InPageEdit 0.19 files

This branch holds the files InPageEdit 0.19 reads from registry.ipe.wiki. The build on `master` fetches this branch and extracts it into the site root, as is:

| Path | Read by 0.19 as |
| --- | --- |
| `registry.v1.json`, `registry.v1.schema.json` | the plugin registry, `base_url: "./legacy-v1/"` |
| `legacy-v1/<id>/` | plugin files listed in `registry.v1.json` |
| `i18n/` | UI strings, at the fixed URL `/i18n/index.json` |

Nothing here is rebuilt: plugin builds are committed, `dist/` included.

## Backports

Send a pull request to this branch with the built files. After it merges, run the deploy workflow on `master` (Actions → "Push dist files to dist branch" → Run workflow): the site updates only when `master` builds.

Keep `README.md` and `.gitattributes` out of the site: `.gitattributes` marks them `export-ignore`, and the build extracts this branch with `git archive`.
