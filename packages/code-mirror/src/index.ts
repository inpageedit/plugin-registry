import './style.scss'

import type { ForkScope, InPageEdit } from '@inpageedit/core'

declare global {
  /** Set when the wiki already loads CodeMirror (e.g. the CodeMirror6 gadget) */
  const CodeMirror6: any
}

declare module '@inpageedit/core' {
  export interface InPageEdit {
    'plugin:code-mirror-v6': ForkScope
  }
}

/** The editor's own theme setting (`light`, `dark` or `auto`), saved by its settings dialog */
const THEME_SETTING_KEY = 'codemirror-mediawiki-theme'
/** Hides the editor between mounting and taking IPE's theme */
const THEMING_CLASS = 'ipe-code-mirror--theming'

export default {
  name: 'code-mirror-v6',
  inject: ['quickEditUI', 'theme'],
  apply: (ctx: InPageEdit) => {
    ctx.set('plugin:code-mirror-v6', ctx.scope)

    let pluginWikiEditor: ForkScope | undefined
    ctx.inject(['plugin:wiki-editor'], (ctx) => {
      pluginWikiEditor = ctx.get('plugin:wiki-editor')
    })

    const CodeMirrorPromise =
      typeof CodeMirror6 === 'function'
        ? Promise.resolve(CodeMirror6)
        : (async () => {
          const pkg = await import(
            // @ts-ignore
            /* @vite-ignore */ 'https://cdn.jsdelivr.net/npm/@bhsd/codemirror-mediawiki@4/dist/mw.min.js'
          )
          return pkg.CodeMirror
        })()

    const mirrors = new Map<HTMLTextAreaElement, any>()
    /**
     * The editor's `auto` only knows the dark mode markers of MediaWiki core skins, and never
     * IPE's own theme setting. Follow IPE instead, unless the user picked a theme in the editor.
     */
    const followsIpe = () => (localStorage.getItem(THEME_SETTING_KEY) || 'auto') === 'auto'
    const syncTheme = (mirror: any) => {
      if (followsIpe()) mirror.setTheme(ctx.theme.currentTheme)
    }
    ctx.on('theme/changed', () => {
      for (const [textarea, mirror] of mirrors) {
        if (textarea.isConnected) syncTheme(mirror)
        else mirrors.delete(textarea)
      }
    })

    ctx.on(
      'quick-edit-ui/opened',
      async ({ textarea, session: { wikiPage: { contentmodel, ns, title } } }) => {
        const CodeMirror = await CodeMirrorPromise
        if (!textarea.isConnected) return

        // CodeMirror measures the textarea after adding its own DOM. With WikiEditor,
        // both briefly share a flex column and the textarea can shrink to its minimum.
        const textareaHeight = textarea.offsetHeight
        // The editor is in the page, in its `auto` theme, while fromTextArea still awaits its
        // config. Keep it invisible until syncTheme, or skins it misreads (MoeSkin dark) flash white.
        const container = followsIpe() ? textarea.parentElement : null
        container?.classList.add(THEMING_CLASS)
        let mirror: any
        try {
          mirror = await CodeMirror.fromTextArea(textarea, contentmodel.toLowerCase(), {
            ns,
            page: title,
            extensions: pluginWikiEditor?.isActive ? ['wikiEditor'] : [],
          })
          if (mirror) {
            mirrors.set(textarea, mirror)
            syncTheme(mirror)
          }
        } finally {
          container?.classList.remove(THEMING_CLASS)
        }
        const view = mirror?.view
        const height = view?.dom.style.height
        if (
          view?.dom.isConnected &&
          height?.endsWith('px') &&
          Number.parseFloat(height) < textareaHeight
        ) {
          // Restore the pre-mount height without overriding flex caps or later resizing.
          view.dom.style.height = `${textareaHeight}px`
          view.requestMeasure()
        }
      }
    )
  },
}
