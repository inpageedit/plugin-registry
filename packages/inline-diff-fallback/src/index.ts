import type { InPageEdit } from '@inpageedit/core'
import { tableToInline } from './layout.js'
import './style.css'

type Layout = 'table' | 'inline'
type BeforeRender = {
  requestedLayout: Layout
  result: { data: { body: string }; layout: Layout; inlineUnavailable: boolean }
}

export default {
  name: 'inline-diff-fallback',
  inject: ['quickDiffUI'],
  apply(ctx: InPageEdit) {
    // The type in the published SDK predates the hook in core PR #255.
    const on = ctx.on as unknown as (event: 'quick-diff-ui/before-render', listener: (payload: BeforeRender) => void) => unknown
    on.call(ctx, 'quick-diff-ui/before-render', (payload) => {
      const { requestedLayout, result } = payload
      if (requestedLayout !== 'inline' || result.layout !== 'table' || !result.inlineUnavailable) return
      const body = tableToInline(result.data.body)
      if (body === undefined) return
      payload.result = { ...result, data: { ...result.data, body }, layout: 'inline', inlineUnavailable: false }
    })
  },
}
