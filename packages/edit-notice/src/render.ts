import DOMPurify from 'dompurify'

function scopedRules(css: string, root: string) {
  if (typeof CSSStyleSheet === 'undefined' || !CSSStyleSheet.prototype.replaceSync) return ''
  const sheet = new CSSStyleSheet()
  // Use CSSOM to parse first; @import is discarded by replaceSync. Only scoped
  // style rules and their media/supports conditions are copied into the page.
  sheet.replaceSync(css)
  function scope(rules: CSSRuleList): string {
    return Array.from(rules, (rule) => {
      if (rule instanceof CSSStyleRule) return rule.cssText
      if (rule instanceof CSSMediaRule) return `@media ${rule.conditionText} { ${scope(rule.cssRules)} }`
      if (rule instanceof CSSSupportsRule) return `@supports ${rule.conditionText} { ${scope(rule.cssRules)} }`
      return ''
    }).join('\n')
  }
  const rules = scope(sheet.cssRules)
  return rules.trim() ? `@scope (#${root}) { ${rules} }` : ''
}

export function renderNotice(html: string, id: number) {
  const inert = document.createElement('template')
  inert.innerHTML = html
  const styles = new Map<string, string>()
  for (const style of inert.content.querySelectorAll('style[data-mw-deduplicate^="TemplateStyles:"]')) {
    const key = style.getAttribute('data-mw-deduplicate')!
    if (!styles.has(key)) styles.set(key, style.textContent ?? '')
  }

  const safe = DOMPurify.sanitize(inert.innerHTML, {
    RETURN_DOM_FRAGMENT: true,
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'link', 'form', 'input', 'button', 'select', 'textarea'],
  })
  if (!safe) return
  for (const block of safe.querySelectorAll('.mw-editnotice')) {
    if (!block.textContent?.trim() && !block.querySelector('img[src]')) block.remove()
  }
  if (!safe.textContent?.trim() && !safe.querySelector('img[src]')) return

  for (const link of safe.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href')?.trim()
    if (!href || href.startsWith('#')) continue
    link.setAttribute('target', '_blank')
    const rel = new Set((link.getAttribute('rel') ?? '').split(/\s+/).filter(Boolean))
    rel.add('noopener').add('noreferrer')
    link.setAttribute('rel', [...rel].join(' '))
  }

  const content = document.createElement('div')
  content.className = 'ipe-edit-notice__content'
  content.id = `ipe-edit-notice-${id}`
  const wrapped = safe.childElementCount === 1
    && safe.firstElementChild?.classList.contains('mw-parser-output')
    && !Array.from(safe.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim())
  if (wrapped) {
    content.append(safe)
  } else {
    const body = document.createElement('div')
    body.className = 'mw-parser-output'
    body.append(safe)
    content.append(body)
  }

  const css = [...styles.values()].map((text) => scopedRules(text, content.id)).join('\n')
  if (css.trim()) {
    const style = document.createElement('style')
    style.textContent = css
    content.prepend(style)
  }
  return content
}
