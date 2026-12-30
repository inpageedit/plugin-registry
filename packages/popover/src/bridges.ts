/**
 * core's own features take over the actions they have a window for. They are here because core knows
 * no store plugin; any other plugin listens to `popover/action` itself.
 */
import type { InPageEdit } from '@inpageedit/core'
import { compareFromLink } from './extensions/links.js'

export const quickEditBridge = {
  name: 'popover-quick-edit',
  inject: ['quickEditUI'],
  apply(ctx: InPageEdit) {
    ctx.on('popover/action', ({ id, title }) => {
      if (id !== 'edit') return
      void ctx.quickEditUI.open({ title })
      return true
    })
  },
}

export const quickUsageBridge = {
  name: 'popover-quick-usage',
  inject: ['quickUsageUI'],
  apply(ctx: InPageEdit) {
    // Not `file-usage`: Quick Usage lists links and transclusions, not the use of an image
    ctx.on('popover/action', ({ id, title }) => {
      if (id !== 'backlinks') return
      ctx.quickUsageUI.showBacklinks({ title })
      return true
    })
  },
}

export const quickDiffBridge = {
  name: 'popover-quick-diff',
  inject: ['quickDiffUI', 'wikiTitle'],
  apply(ctx: InPageEdit) {
    ctx.on('popover/action', ({ id, href }) => {
      if (id !== 'diff') return
      const link = ctx.wikiTitle.parseWikiLink(href)
      const compare = link && compareFromLink(link)
      if (!compare) return
      ctx.quickDiffUI.open(compare)
      return true
    })
  },
}
