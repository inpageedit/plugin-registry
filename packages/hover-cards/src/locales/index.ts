import type { InPageEdit } from '@inpageedit/core'
import en from './en.json'
import zhHans from './zh-hans.json'
import zhHant from './zh-hant.json'

export const NS = 'hoverCards'
export const locales = { en, 'zh-hans': zhHans, 'zh-hant': zhHant }

/** Messages of one section of the locale files */
export function translator<S extends keyof typeof en>(ctx: InPageEdit, section: S) {
  return (key: keyof (typeof en)[S] & string, params?: Record<string, string>): string =>
    ctx.$(`${NS}.${section}.${key}`, params)
}
