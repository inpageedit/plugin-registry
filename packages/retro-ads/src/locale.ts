export type Local = (hans: string, hant: string, en: string, ja: string) => string

export function pickLocale(lang: string): Local {
  if (/^zh-(?:hant|tw|hk|mo)(?:-|$)/i.test(lang)) return (_hans, hant) => hant
  if (/^zh(?:-|$)/i.test(lang)) return (hans) => hans
  if (/^ja(?:-|$)/i.test(lang)) return (_hans, _hant, _en, ja) => ja
  return (_hans, _hant, en) => en
}
