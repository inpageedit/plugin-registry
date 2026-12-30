import type { InPageEdit } from '@inpageedit/core'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import css from './style.css?inline'

const namespace = 'classicLinks'
const editSelector = 'a.ipe-in-article-link.ipe-quick-edit-link:has(> svg)'
const editClass = 'ipe-classic-edit-text'
const dividerClass = 'ipe-classic-edit-divider'
const nativePunctuationClass = 'ipe-classic-edit-native-punctuation'
const bracketClass = 'ipe-classic-edit-bracket'
const diffClass = 'ipe-classic-native-diff'
const diffSelector = 'a.ipe-in-article-link.ipe-quick-diff-link'
const historyCompareSelector = '#mw-history-compare .mw-history-compareselectedversions-button'
const historyClass = 'ipe-classic-native-history'
const quickHistorySelector = 'a.ipe-in-article-link.ipe-quick-history-link'

function dividerText(link: HTMLAnchorElement): string {
  // ResourceLoader's existing message store; don't request anything from the wiki.
  if (typeof mw !== 'undefined' && typeof mw.message === 'function') {
    const message = mw.message('pipe-separator')
    if (message.exists()) return message.text()
  }
  return link.closest('.mw-editsection')?.querySelector('.mw-editsection-divider:not(.' + dividerClass + ')')?.textContent || ' | '
}

function sectionUsesGeneratedPunctuation(section: Element): boolean {
  // T268900 moved separators/brackets to CSS but kept the old HTML (hidden).
  // T432071 subsequently moved the bracket rules from the wrapper to the links.
  const visibleBracket = [...section.querySelectorAll('.mw-editsection-bracket')].some((element) => {
    const style = getComputedStyle(element)
    return style.display !== 'none' && style.visibility !== 'hidden'
  })
  if (visibleBracket) return false
  const hasBracket = (element: Element | undefined, pseudo: '::before' | '::after', bracket: string) => {
    if (!element) return false
    const style = getComputedStyle(element, pseudo)
    return style.display !== 'none' && style.visibility !== 'hidden' && style.content.includes(bracket)
  }
  const links = [...section.querySelectorAll('a')]
  const first = links.find((link) => !link.matches('.ipe-in-article-link'))
  return (hasBracket(section, '::before', '[') || hasBracket(first, '::before', '[')) &&
    (hasBracket(section, '::after', ']') || hasBracket(links.at(-1), '::after', ']'))
}

function historyQuickDiffButton(native: Element): HTMLElement | null {
  const adjacent = native.nextElementSibling
  // QuickDiffUI mounts a Solid component with ctx.mount, which inserts a
  // display:contents holder around it. A direct adjacent span is also supported.
  const control = adjacent?.matches('.ipe-quick-diff-history')
    ? adjacent
    : adjacent?.matches('div, span')
      ? adjacent.querySelector(':scope > .ipe-quick-diff-history:only-child')
      : null
  return control?.querySelector<HTMLButtonElement>(':scope > button[type="button"]') ?? null
}

function isPlainClick(event: MouseEvent): boolean {
  return !event.defaultPrevented && event.button === 0 &&
    !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey
}

export default {
  name: 'classic-links',
  inject: ['preferences', 'i18n'],
  apply(ctx: InPageEdit) {
    const prefs = ctx.preferences.define(namespace, {
      schema: ctx.Schema.object({
        quickEditText: ctx.Schema.boolean().default(true),
        articleEditText: ctx.Schema.boolean().default(true),
        nativeDiff: ctx.Schema.boolean().default(true),
        nativeHistory: ctx.Schema.boolean().default(true),
        diffEditText: ctx.Schema.boolean().default(true),
      }),
      form: {
        category: 'editor',
        title: '.title',
        fields: [
          { key: 'quickEditText', type: 'boolean', label: '.quickEditText' },
          { key: 'articleEditText', type: 'boolean', label: '.articleEditText' },
          { key: 'nativeDiff', type: 'boolean', label: '.nativeDiff' },
          { key: 'nativeHistory', type: 'boolean', label: '.nativeHistory' },
          { key: 'diffEditText', type: 'boolean', label: '.diffEditText' },
        ],
      },
    })

    const labels = new Map<HTMLAnchorElement, {
      label: HTMLSpanElement
      prefix?: HTMLSpanElement
      suffix?: HTMLSpanElement
      container: Element | null
    }>()
    let active = true
    const root = document.documentElement
    // Apply styles in the same task as the preference classes and decorations.
    // Do not wait for a second stylesheet download after the market loads us.
    const style = document.createElement('style')
    style.textContent = css
    ctx.mount(document.head, style, 'prepend')
    const localeReady = ctx.i18n.define(namespace, { en, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const text = () => ctx.$(`${namespace}.quickEdit`)
    // MediaWiki wraps the edit link in each native revision title in .mw-diff-edit.
    // Like section editing, this is an edit control, not an ordinary article link.
    const editContainer = (link: HTMLAnchorElement) => link.closest('.mw-editsection, .mw-diff-edit')
    const editEnabled = (link: HTMLAnchorElement) => {
      if (link.closest('#pagehistory, .ipe-quick-edit-history')) return false
      const container = editContainer(link)
      return prefs.get(container?.matches('.mw-diff-edit')
        ? 'diffEditText'
        : container ? 'quickEditText' : 'articleEditText')
    }
    const clearLink = (link: HTMLAnchorElement) => {
      const entry = labels.get(link)
      if (!entry) return
      entry.prefix?.remove()
      entry.suffix?.remove()
      entry.label.remove()
      link.classList.remove(editClass, nativePunctuationClass)
      labels.delete(link)
    }
    const clear = () => {
      for (const link of labels.keys()) clearLink(link)
    }
    const punctuation = (className: string, content: string) => {
      const span = document.createElement('span')
      span.className = className
      span.setAttribute('aria-hidden', 'true')
      span.textContent = content
      return span
    }
    const decorate = (link: HTMLAnchorElement) => {
      if (!link.isConnected || !editEnabled(link) || labels.has(link) || link.textContent?.trim()) return
      // Preserve the actual IPE anchor, including its original click handler.
      const label = document.createElement('span')
      const container = editContainer(link)
      const section = container?.matches('.mw-editsection') ? container : null
      const nativePunctuation = section && sectionUsesGeneratedPunctuation(section)
      // The native diff wrapper already provides the parentheses; place our
      // divider and link inside, so it reads “(edit | quick edit)”.
      const prefix = container
        ? nativePunctuation ? undefined : punctuation(
          section ? 'mw-editsection-divider ' + dividerClass : dividerClass,
          dividerText(link),
        )
        : punctuation(bracketClass, '[')
      const suffix = container ? undefined : punctuation(bracketClass, ']')
      label.textContent = text()
      label.className = 'ipe-classic-edit-label'
      if (prefix) link.before(prefix)
      if (suffix) link.after(suffix)
      link.append(label)
      link.classList.add(editClass)
      if (nativePunctuation) link.classList.add(nativePunctuationClass)
      labels.set(link, { label, prefix, suffix, container })
    }
    const scan = (parent: Element) => {
      if (parent.matches(editSelector)) decorate(parent as HTMLAnchorElement)
      parent.querySelectorAll<HTMLAnchorElement>(editSelector).forEach(decorate)
    }
    const observer = new MutationObserver((records) => {
      for (const [link, { label, prefix, suffix, container }] of labels) {
        if (!link.isConnected || !editEnabled(link)) {
          clearLink(link)
          continue
        }
        if (container !== editContainer(link)) {
          // A client-side update moved this link between edit controls or article content.
          clearLink(link)
          decorate(link)
          continue
        }
        if (prefix && prefix.nextElementSibling !== link) link.before(prefix)
        if (suffix && suffix.previousElementSibling !== link) link.after(suffix)
        if (label.parentElement !== link) link.append(label)
      }
      for (const record of records) {
        // IPE can finish rendering the SVG after the anchor has been inserted.
        if (record.target instanceof Element && record.target.matches(editSelector)) {
          decorate(record.target as HTMLAnchorElement)
        }
        for (const node of record.addedNodes) if (node instanceof Element) scan(node)
      }
    })
    const syncEdit = () => {
      observer.disconnect()
      if (!active || (!prefs.get('quickEditText') && !prefs.get('articleEditText') && !prefs.get('diffEditText'))) return clear()
      for (const link of labels.keys()) if (!editEnabled(link)) clearLink(link)
      scan(root)
      observer.observe(root, { childList: true, subtree: true })
    }
    const syncDiff = () => root.classList.toggle(diffClass, active && prefs.get('nativeDiff'))
    const syncHistory = () => root.classList.toggle(historyClass, active && prefs.get('nativeHistory'))
    const syncLocale = () => {
      // The label is real DOM text, not CSS-generated content, so it names the link
      // for keyboard and assistive-technology users too.
      for (const [link, { label, prefix, suffix }] of labels) {
        label.textContent = text()
        if (prefix && !suffix) prefix.textContent = dividerText(link)
      }
    }

    const onClick = (event: MouseEvent) => {
      if (!prefs.get('nativeDiff') && !prefs.get('nativeHistory')) return
      if (!isPlainClick(event) || !(event.target instanceof Element)) return
      const native = event.target.closest('a[href]:not(.ipe-in-article-link, .ipe-quick-edit-link), ' + historyCompareSelector)
      if (!native) return
      // Reuse the adjacent IPE control instead of re-parsing native URLs.
      // If the corresponding feature is disabled, native navigation is unchanged.
      const next = native.nextElementSibling
      let quick: Element | null = null
      if (native instanceof HTMLAnchorElement) {
        if (prefs.get('nativeDiff') && next?.matches(diffSelector) ||
            prefs.get('nativeHistory') && next?.matches(quickHistorySelector)) quick = next
      } else if (prefs.get('nativeDiff')) {
        quick = historyQuickDiffButton(native)
      }
      if (!(quick instanceof HTMLElement)) return
      event.preventDefault()
      quick.click()
    }

    ctx.effect(() => {
      document.addEventListener('click', onClick)
      return () => {
        active = false
        observer.disconnect()
        root.classList.remove(diffClass, historyClass)
        document.removeEventListener('click', onClick)
        clear()
      }
    })
    prefs.watch('quickEditText', syncEdit)
    prefs.watch('articleEditText', syncEdit)
    prefs.watch('diffEditText', syncEdit)
    prefs.watch('nativeDiff', syncDiff)
    prefs.watch('nativeHistory', syncHistory)
    ctx.on('i18n/changed', syncLocale)
    void localeReady.then(syncLocale)
    syncEdit()
    syncDiff()
    syncHistory()
  },
}
