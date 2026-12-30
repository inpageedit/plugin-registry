import { type Child, h } from '../dom.js'

const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
export const formatTime = (timestamp: string) => dateTime.format(new Date(timestamp))
export const formatNumber = (n: number) => n.toLocaleString()

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`
}

/** An image that disappears when it cannot be loaded, e.g. a file name that does not exist */
export function image(src: string): HTMLElement {
  const img = h('img', { alt: '', decoding: 'async' })
  const frame = h('div', { className: 'ipe-hover-card__image' }, img)
  img.onerror = () => frame.remove()
  img.src = src
  return frame
}

export const text = (content: string) => h('p', { className: 'ipe-hover-card__text' }, content)

/** Small print, one fact per line */
export const facts = (...lines: Child[]) =>
  h('ul', { className: 'ipe-hover-card__facts' }, ...lines.map((line) => line && h('li', {}, line)))
