import type { QuickCatContext } from './types.js'

const helpCache = new Map<string, string>()

// Default-sort help: API (allmessages) first, then mw.msg, then built-in
export async function getDefaultSortHelp(qc: QuickCatContext): Promise<string> {
  const { ctx, logger } = qc
  const key = 'visualeditor-dialog-meta-categories-defaultsort-help'
  const { wgContentLanguage, wgUserLanguage } = ctx.currentPage.pageContext
  const lang: string = wgContentLanguage || wgUserLanguage || 'zh'
  if (helpCache.has(lang)) return helpCache.get(lang)!

  try {
    const { data } = await ctx.api.get({
      action: 'query',
      meta: 'allmessages',
      ammessages: key,
      amlang: lang,
      amincludelocal: 1,
    })
    const m = (data as any)?.query?.allmessages?.[0]
    // formatversion=2 exposes 'content'; legacy uses '*'
    const text: string | undefined = m && (m['*'] || m.content)
    if (m && !m.missing && text && text !== key) {
      helpCache.set(lang, text)
      logger.info('default sort help resolved via API (lang=' + lang + ')')
      return text
    }
    logger.warn('default sort help: API returned no message (lang=' + lang + ')')
  } catch (e) {
    logger.warn('getDefaultSortHelp api failed:', e)
  }

  // Last resort before the built-in string; `mw` is not guaranteed to exist
  try {
    if (typeof mw !== 'undefined' && mw.msg) {
      const msg = mw.msg(key)
      // mw.msg returns the key itself when the message is missing
      if (msg && msg !== key && !/^[⧼([<]/.test(msg)) {
        helpCache.set(lang, msg)
        return msg
      }
    }
  } catch {
    /* ignore */
  }

  helpCache.set(
    lang,
    'You can override how this page is sorted when displayed within a category by setting a different index to sort with instead. This is often used to make pages about people show by last name, but be named with their first name shown first.'
  )
  logger.warn('default sort help: fell back to built-in English')
  return helpCache.get(lang)!
}
