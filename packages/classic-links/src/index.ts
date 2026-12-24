import type { InPageEdit } from '@inpageedit/core'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import './style.css'

const namespace = 'classicLinks'
const editSelector = 'a.ipe-in-article-link.ipe-quick-edit-link:has(> svg)'
const editClass = 'ipe-classic-edit-text'
const dividerClass = 'ipe-classic-edit-divider'
const bracketClass = 'ipe-classic-edit-bracket'
const diffClass = 'ipe-classic-native-diff'
const diffSelector = 'a.ipe-in-article-link.ipe-quick-diff-link'
const historySelector = '#mw-history-compare .mw-history-compareselectedversions-button'

function dividerText(link: HTMLAnchorElement): string {
  // ResourceLoader's existing message store; don't request anything from the wiki.
  if (typeof mw !== 'undefined' && typeof mw.message === 'function') {
    const message = mw.message('pipe-separator')
    if (message.exists()) return message.text()
  }
  return link.closest('.mw-editsection')?.querySelector('.mw-editsection-divider:not(.' + dividerClass + ')')?.textContent || ' | '
}

function historyQuickDiffButton(native: Element): HTMLElement | null {
  const adjacent = native.nextElementSibling
  // QuickDiffUI mounts a Solid component with ctx.mount, which inserts a
  // display:contents div around it. A direct adjacent span is also supported.
  const control = adjacent?.matches('.ipe-quick-diff-history')
    ? adjacent
    : adjacent?.matches('div')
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
      }),
      form: {
        category: 'editor',
        title: '.title',
        fields: [
          { key: 'quickEditText', type: 'boolean', label: '.quickEditText' },
          { key: 'articleEditText', type: 'boolean', label: '.articleEditText' },
          { key: 'nativeDiff', type: 'boolean', label: '.nativeDiff' },
        ],
      },
    })

    const labels = new Map<HTMLAnchorElement, {
      label: HTMLSpanElement
      prefix: HTMLSpanElement
      suffix?: HTMLSpanElement
    }>()
    let active = true
    const root = document.documentElement
    const localeReady = ctx.i18n.define(namespace, { en, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const text = () => ctx.$(`${namespace}.quickEdit`)
    const isSection = (link: HTMLAnchorElement) => !!link.closest('.mw-editsection')
    const editEnabled = (link: HTMLAnchorElement) =>
      !link.closest('#pagehistory, .ipe-quick-edit-history') &&
      prefs.get(isSection(link) ? 'quickEditText' : 'articleEditText')
    const clearLink = (link: HTMLAnchorElement) => {
      const entry = labels.get(link)
      if (!entry) return
      entry.prefix.remove()
      entry.suffix?.remove()
      entry.label.remove()
      link.classList.remove(editClass)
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
      const section = isSection(link)
      const prefix = section
        ? punctuation('mw-editsection-divider ' + dividerClass, dividerText(link))
        : punctuation(bracketClass, '[')
      const suffix = section ? undefined : punctuation(bracketClass, ']')
      label.textContent = text()
      label.className = 'ipe-classic-edit-label'
      link.before(prefix)
      if (suffix) link.after(suffix)
      link.append(label)
      link.classList.add(editClass)
      labels.set(link, { label, prefix, suffix })
    }
    const scan = (parent: Element) => {
      if (parent.matches(editSelector)) decorate(parent as HTMLAnchorElement)
      parent.querySelectorAll<HTMLAnchorElement>(editSelector).forEach(decorate)
    }
    const observer = new MutationObserver((records) => {
      for (const [link, { label, prefix, suffix }] of labels) {
        if (!link.isConnected || !editEnabled(link)) {
          clearLink(link)
          continue
        }
        const section = isSection(link)
        if (section === !!suffix) {
          // A client-side update moved this link between a heading and the article.
          clearLink(link)
          decorate(link)
          continue
        }
        if (prefix.nextElementSibling !== link) link.before(prefix)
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
      if (!active || (!prefs.get('quickEditText') && !prefs.get('articleEditText'))) return clear()
      for (const link of labels.keys()) if (!editEnabled(link)) clearLink(link)
      scan(root)
      observer.observe(root, { childList: true, subtree: true })
    }
    const syncDiff = () => root.classList.toggle(diffClass, active && prefs.get('nativeDiff'))
    const syncLocale = () => {
      // The label is real DOM text, not CSS-generated content, so it names the link
      // for keyboard and assistive-technology users too.
      for (const [link, { label, prefix, suffix }] of labels) {
        label.textContent = text()
        if (!suffix) prefix.textContent = dividerText(link)
      }
    }

    const onClick = (event: MouseEvent) => {
      if (!prefs.get('nativeDiff') || !isPlainClick(event) || !(event.target instanceof Element)) return
      const native = event.target.closest('a[href]:not(.ipe-in-article-link, .ipe-quick-edit-link), ' + historySelector)
      if (!native) return
      // Reuse the adjacent IPE control instead of parsing revision URLs independently.
      // If IPE has not decorated a link (or its Quick Diff feature is disabled),
      // do not intercept native navigation.
      const next = native.nextElementSibling
      const quick = native instanceof HTMLAnchorElement
        ? next?.matches(diffSelector) ? next : null
        : historyQuickDiffButton(native)
      if (!(quick instanceof HTMLElement)) return
      event.preventDefault()
      quick.click()
    }

    ctx.effect(() => {
      document.addEventListener('click', onClick)
      return () => {
        active = false
        observer.disconnect()
        root.classList.remove(diffClass)
        document.removeEventListener('click', onClick)
        clear()
      }
    })
    prefs.watch('quickEditText', syncEdit)
    prefs.watch('articleEditText', syncEdit)
    prefs.watch('nativeDiff', syncDiff)
    ctx.on('i18n/changed', syncLocale)
    void localeReady.then(syncLocale)
    syncEdit()
    syncDiff()
  },
}
