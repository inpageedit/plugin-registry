import type { InPageEdit } from '@inpageedit/core'
import { initCategoryNsInfo } from './parse.js'
import type { QuickCatContext } from './types.js'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'

export const PLUGIN_NAME = 'quick-cat'
// Shared by i18n and preferences: preference form labels resolve in this i18n namespace,
// and the 0.19 → 1.0 settings migration maps `quickCat.*` keys to it
export const NAMESPACE = 'quickCat'

export const DEFAULT_SUMMARY = '[IPE-NEXT] Quick Cat'

// Messages the shared `std` dictionary already has; the rest live in quickCat.*
const STD_KEYS: Record<string, string> = {
  cancel: 'std.cancel',
  save: 'std.save',
  refresh: 'std.refresh',
  add: 'std.add',
  remove: 'std.remove',
  minorEdit: 'std.minorEdit',
  summaryLabel: 'std.summary',
}

// Per-plugin context factory: routes logging + i18n through ctx, holds nsInfo
export function createQuickCatContext(ctx: InPageEdit): QuickCatContext {
  const logger = ctx.logger(PLUGIN_NAME)

  // zh-hant only carries a few strings; the rest fall back to zh-hans via the locale chain
  ctx.i18n.define(NAMESPACE, { en, 'zh-hans': zhHans, 'zh-hant': zhHant })

  const nsInfo = initCategoryNsInfo(ctx)

  // Absolute keys: they resolve the same inside async callbacks
  const t = (key: string, params?: Record<string, unknown>): string =>
    ctx.$(STD_KEYS[key] ?? `${NAMESPACE}.${key}`, params)

  return { ctx, logger, nsInfo, suggestSeq: 0, optSeq: 0, t }
}
