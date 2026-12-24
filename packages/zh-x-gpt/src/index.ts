import type { InPageEdit } from '@inpageedit/core'
import messages from './locales/zh-x-gpt.json'

const language = 'zh-x-gpt'

export default {
  name: 'zh-x-gpt',
  inject: ['i18n', 'preferences'],
  apply(ctx: InPageEdit) {
    void ctx.i18n.define(`$${language}`, messages)
    ctx.preferences.setDefaults('i18n', { language })
  },
}
