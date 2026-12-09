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

export default {
  name: 'code-mirror-v6',
  inject: ['quickEditUI'],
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

    ctx.on(
      'quick-edit-ui/opened',
      async ({ textarea, session: { wikiPage: { contentmodel, ns, title } } }) => {
        const CodeMirror = await CodeMirrorPromise
        CodeMirror.fromTextArea(textarea, contentmodel.toLowerCase(), {
          ns,
          page: title,
          extensions: pluginWikiEditor?.isActive ? ['wikiEditor'] : [],
        })
      }
    )
  },
}
