import './style.css'

import type { ForkScope, InPageEdit } from '@inpageedit/core'

declare global {
  interface Window {
    mw: {
      addWikiEditor: (textarea: JQuery<HTMLTextAreaElement>) => void
    }
  }
}

declare module '@inpageedit/core' {
  export interface InPageEdit {
    'plugin:wiki-editor': ForkScope
  }
}

export default {
  name: 'wiki-editor',
  inject: ['quickEditUI'],
  apply(ctx: InPageEdit) {
    ctx.set('plugin:wiki-editor', ctx.scope)

    let pluginCodeMirror: ForkScope | undefined
    ctx.inject(['plugin:code-mirror-v6'], (ctx) => {
      pluginCodeMirror = ctx.get('plugin:code-mirror-v6')
    })

    ctx.on('quick-edit-ui/opened', async ({ textarea }) => {
      if (pluginCodeMirror?.isActive) {
        return
      }
      const registered = !!mw.loader.getState('ext.wikiEditor')
      if (!textarea || !registered) {
        return
      }
      if (typeof window.mw?.addWikiEditor === 'function') {
        window.mw.addWikiEditor($(textarea))
      } else {
        mw.loader.load(['ext.wikiEditor'])
      }
    })
  },
}
