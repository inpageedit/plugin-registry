import type { InPageEdit } from '@inpageedit/core'
import messages from './locales/zh-x-claude.json'

const language = 'zh-x-claude'

export default {
  name: language,
  inject: ['i18n', 'preferences'],
  apply(ctx: InPageEdit) {
    void ctx.i18n.define(`$${language}`, messages)
    ctx.preferences.setDefaults('i18n', { language })
  },
}
