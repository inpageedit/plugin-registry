/**
 * README.md → a standalone page: the plugin's package info on top, the document in `.ipe-prose`.
 *
 * READMEs are third-party text shown next to the wiki, so raw HTML stays disabled: it comes out as
 * visible text. markdown-it itself drops `javascript:` and similar links. The page carries its CSS
 * inline and needs no script, so it also works in a sandboxed iframe or as `srcdoc`; the scripts
 * only reveal and translate the site header and footer when the page is opened by itself.
 */
import { existsSync, readFileSync } from 'node:fs'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve, sep } from 'node:path'
import MarkdownIt from 'markdown-it'
import { createHighlighter } from 'shiki'

export const README_SOURCE = 'README.md'
export const README_PAGE = 'index.html'

const REPO_FILES = 'https://github.com/inpageedit/plugin-registry/blob/master/packages'
const CSS_FILE = resolve(import.meta.dirname, 'page.css')
const HEADER_FILE = resolve(import.meta.dirname, 'header.html')
const FOOTER_FILE = resolve(import.meta.dirname, 'footer.html')

export interface ReadmePackageJson {
  name?: string
  version?: string
  description?: string
  author?: string | { name?: string }
  license?: string
  homepage?: string
  repository?: string | { url?: string }
  peerDependencies?: Record<string, string>
  $ipe?: { name?: string; description?: string; categories?: string[] }
}

/** Fences in any other language are shown without colours */
const highlighter = await createHighlighter({
  themes: ['github-light', 'github-dark'],
  langs: [
    ...['js', 'ts', 'jsx', 'tsx', 'vue', 'json', 'jsonc', 'yaml', 'html', 'css', 'scss', 'less'],
    ...['bash', 'diff', 'markdown', 'wikitext', 'lua', 'php'],
  ],
})

const md = new MarkdownIt({
  html: false,
  linkify: true,
  highlight: (code, lang) =>
    highlighter.getLoadedLanguages().includes(lang)
      ? highlighter.codeToHtml(code.trimEnd(), {
          lang,
          themes: { light: 'github-light', dark: 'github-dark' },
          defaultColor: 'light-dark()',
        })
      : '',
})
// GFM links bare URLs only; fuzzy matching would also link file names such as `README.md`
md.linkify.set({ fuzzyLink: false, fuzzyEmail: false })
const esc = md.utils.escapeHtml

const isRelative = (url: string) => !/^([a-z][a-z\d+.-]*:|\/|#)/i.test(url)

/** GFM task lists: `- [ ] text` / `- [x] text` */
md.core.ruler.after('inline', 'task-lists', (state) => {
  state.tokens.forEach((token, i) => {
    if (token.type !== 'inline') return
    const item = state.tokens[i - 2]
    const text = token.children?.[0]
    const mark = item?.type === 'list_item_open' && text?.content.match(/^\[([ xX])\]\s+/)
    if (!mark || !text) return
    item.attrJoin('class', 'task')
    text.content = text.content.slice(mark[0].length)
    const box = new state.Token('html_inline', '', 0)
    box.content = `<input type="checkbox" disabled${mark[1] === ' ' ? '' : ' checked'}> `
    token.children!.unshift(box)
  })
})

/** Heading ids as GitHub makes them, so `[text](#heading)` works here too */
md.renderer.rules.heading_open = (tokens, idx, options, _env, self) => {
  const slug = tokens[idx + 1]!.content
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s/g, '-')
  tokens[idx]!.attrSet('id', slug)
  return self.renderToken(tokens, idx, options)
}

type RenderEnv = {
  id: string
  /** Files the README shows from its own directory, e.g. `./docs/shot.png` */
  images: Set<string>
}

md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx]!
  const href = String(token.attrGet('href') ?? '')
  // The site has only the built files, so links to sources go to the repository
  if (isRelative(href)) {
    token.attrSet('href', new URL(href, `${REPO_FILES}/${(env as RenderEnv).id}/`).href)
  }
  if (!href.startsWith('#')) {
    token.attrSet('target', '_blank')
    token.attrSet('rel', 'noopener')
  }
  return self.renderToken(tokens, idx, options)
}

const renderImage = md.renderer.rules.image!
md.renderer.rules.image = (tokens, idx, options, env, self) => {
  const src = String(tokens[idx]!.attrGet('src') ?? '')
  if (isRelative(src)) (env as RenderEnv).images.add(decodeURI(src.replace(/[?#].*$/, '')))
  tokens[idx]!.attrSet('loading', 'lazy')
  return renderImage(tokens, idx, options, env, self)
}

// Same colours as the registry's front page
const CATEGORIES: Record<string, [label: string, color: string]> = {
  editor: ['Editor', '#2196f3'],
  toolbox: ['Toolbox', '#009688'],
  administration: ['Administration', '#607d8b'],
  theme: ['Theme', '#9c27b0'],
  skin: ['Theme', '#9c27b0'],
  'language-pack': ['Language pack', '#3f51b5'],
  fun: ['Fun', '#e91e63'],
}

const httpUrl = (url?: string) => (url && /^https?:\/\//i.test(url) ? url : undefined)

function renderHeader(id: string, pkg: ReadmePackageJson, verified: boolean) {
  const categories = pkg.$ipe?.categories ?? []
  const labels = [...new Set(categories.map((key) => CATEGORIES[key]?.[0] ?? key))]
  const color = categories.map((key) => CATEGORIES[key]?.[1]).find(Boolean) ?? '#ff5722'
  const author = (typeof pkg.author === 'string' ? pkg.author : pkg.author?.name)
    ?.replace(/\s*[<(].*$/, '')
    .trim()
  const range =
    pkg.peerDependencies?.['@inpageedit/core'] ?? pkg.peerDependencies?.['@inpageedit/engine']
  const description = pkg.$ipe?.description || pkg.description
  const facts = [
    ['Author', author],
    ['License', pkg.license],
    ['InPageEdit', range],
    ['Package', pkg.name],
  ].filter(([, value]) => value)
  const links = [
    ['Homepage', httpUrl(pkg.homepage)],
    [
      'Repository',
      httpUrl(typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url),
    ],
    ['Source', `${REPO_FILES.replace('/blob/', '/tree/')}/${id}`],
  ].filter(([, url]) => url)

  return `<header class="brick plugin" style="--c: ${color}">
  <div class="plugin-top">
    <span>${esc(labels.join(' · ') || 'Other')}</span>
    <span class="studs" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
  </div>
  <div class="plugin-body">
    <div class="plugin-head">
      <h1>${esc(pkg.$ipe?.name || pkg.name || id)}</h1>
      <span class="tag">v${esc(pkg.version || '0.0.0')}</span>
      ${verified ? '<span class="tag is-success">✓ Verified</span>' : ''}
    </div>
    ${description ? `<p class="plugin-desc">${esc(description)}</p>` : ''}
    <dl>${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value!)}</dd></div>`).join('')}</dl>
    <nav>${links.map(([label, url]) => `<a class="btn" href="${esc(url!)}" target="_blank" rel="noopener">${label}</a>`).join('')}</nav>
  </div>
</header>`
}

export function renderReadme(
  id: string,
  pkg: ReadmePackageJson,
  markdown: string,
  verified = false,
): { html: string; images: string[] } {
  const env: RenderEnv = { id, images: new Set() }
  const tokens = md.parse(markdown, env)
  // The header already shows the plugin's name
  if (tokens[0]?.type === 'heading_open' && tokens[0].tag === 'h1') tokens.splice(0, 3)
  const body = md.renderer.render(tokens, md.options, env)
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<script>if (window.top === window) document.documentElement.classList.add('standalone')</script>
<title>${esc(pkg.$ipe?.name || pkg.name || id)} - InPageEdit Plugin Registry</title>
<link rel="icon" href="https://www.ipe.wiki/images/logo/ipe-next-uwu.png">
<style>
${readFileSync(CSS_FILE, 'utf-8')}</style>
</head>
<body>
<div class="page">
${readFileSync(HEADER_FILE, 'utf-8')}${renderHeader(id, pkg, verified)}
<main class="brick ipe-prose">
${body}</main>
${readFileSync(FOOTER_FILE, 'utf-8')}</div>
</body>
</html>
`
  return { html, images: [...env.images] }
}

/** Write the page and the images it shows into `dest`. Returns the page's name, if there is one. */
export async function buildReadme(
  id: string,
  pkg: ReadmePackageJson,
  src: string,
  dest: string,
  verified: boolean,
): Promise<string | undefined> {
  if (!existsSync(join(src, README_SOURCE))) return
  const { html, images } = renderReadme(
    id,
    pkg,
    await readFile(join(src, README_SOURCE), 'utf-8'),
    verified,
  )
  for (const image of images) {
    const from = resolve(src, image)
    if (!from.startsWith(src + sep) || !existsSync(from)) {
      throw new Error(`${README_SOURCE} of ${id} shows a missing image: ${image}`)
    }
    const to = join(dest, image)
    await mkdir(dirname(to), { recursive: true })
    await copyFile(from, to)
  }
  await writeFile(join(dest, README_PAGE), html, 'utf-8')
  return README_PAGE
}
