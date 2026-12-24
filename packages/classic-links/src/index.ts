import type { InPageEdit } from '@inpageedit/core'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import './style.css'

const namespace = 'classicLinks'
const editSelector = 'a.ipe-in-article-link.ipe-quick-edit-link:has(> svg)'
const editClass = 'ipe-classic-edit-text'
const dividerClass = 'ipe-classic-edit-divider'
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
        nativeDiff: ctx.Schema.boolean().default(true),
      }),
      form: {
        category: 'editor',
        title: '.title',
        fields: [
          { key: 'quickEditText', type: 'boolean', label: '.quickEditText' },
          { key: 'nativeDiff', type: 'boolean', label: '.nativeDiff' },
        ],
      },
    })

    const labels = new Map<HTMLAnchorElement, { label: HTMLSpanElement; divider: HTMLSpanElement }>()
    let active = true
    const root = document.documentElement
    const localeReady = ctx.i18n.define(namespace, { en, 'zh-hans': zhHans, 'zh-hant': zhHant })
    const text = () => ctx.$(`${namespace}.quickEdit`)
    const clear = () => {
      for (const [link, { label, divider }] of labels) {
        divider.remove()
        label.remove()
        link.classList.remove(editClass)
      }
      labels.clear()
    }
    const decorate = (link: HTMLAnchorElement) => {
      if (!link.isConnected || labels.has(link) || link.textContent?.trim()) return
      // Preserve the actual IPE anchor, including its original click handler.
      const label = document.createElement('span')
      const divider = document.createElement('span')
      divider.className = 'mw-editsection-divider ' + dividerClass
      divider.setAttribute('aria-hidden', 'true')
      divider.textContent = dividerText(link)
      label.textContent = text()
      label.className = 'ipe-classic-edit-label'
      link.before(divider)
      link.append(label)
      link.classList.add(editClass)
      labels.set(link, { label, divider })
    }
    const scan = (parent: Element) => {
      if (parent.matches(editSelector)) decorate(parent as HTMLAnchorElement)
      parent.querySelectorAll<HTMLAnchorElement>(editSelector).forEach(decorate)
    }
    const observer = new MutationObserver((records) => {
      for (const [link, { label, divider }] of labels) {
        if (link.isConnected) {
          if (divider.nextElementSibling !== link) link.before(divider)
          continue
        }
        divider.remove()
        label.remove()
        link.classList.remove(editClass)
        labels.delete(link)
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
      if (!active || !prefs.get('quickEditText')) return clear()
      scan(root)
      observer.observe(root, { childList: true, subtree: true })
    }
    const syncDiff = () => root.classList.toggle(diffClass, active && prefs.get('nativeDiff'))
    const syncLocale = () => {
      // The label is real DOM text, not CSS-generated content, so it names the link
      // for keyboard and assistive-technology users too.
      for (const [link, { label, divider }] of labels) {
        label.textContent = text()
        divider.textContent = dividerText(link)
      }
    }

    const onClick = (event: MouseEvent) => {
      if (!prefs.get('nativeDiff') || !isPlainClick(event) || !(event.target instanceof Element)) return
      const native = event.target.closest('a[href]:not(.ipe-in-article-link), ' + historySelector)
      if (!native) return
      // Reuse the adjacent IPE control instead of parsing revision URLs independently.
      // If IPE has not decorated a link (or its Quick Diff feature is disabled),
      // do not intercept native navigation.
      const next = native.nextElementSibling
      const quick = native instanceof HTMLAnchorElement
        ? next?.matches(diffSelector) ? next : null
        : next?.matches('.ipe-quick-diff-history') ? next.querySelector('button') : null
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
    prefs.watch('nativeDiff', syncDiff)
    ctx.on('i18n/changed', syncLocale)
    void localeReady.then(syncLocale)
    syncEdit()
    syncDiff()
  },
}
