const SVG = 'http://www.w3.org/2000/svg'

/** Tabler "clock-bolt" (https://tabler.io/icons), next to IPE's own "pencil-bolt" for quick edit */
const CLOCK_BOLT = ['M20.984 12.53a9 9 0 1 0 -7.552 8.355', 'M12 7v5l3 3', 'M19 16l-2 3h4l-2 3']

export function createHistoryIcon(): SVGSVGElement {
  return svg(
    'svg',
    {
      class: 'ipe-icon ipe-icon--clock-bolt',
      viewBox: '0 0 24 24',
      width: 24,
      height: 24,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    },
    CLOCK_BOLT.map((d) => svg('path', { d }))
  )
}

export function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attributes: Record<string, string | number>,
  children: Node[] = []
): SVGElementTagNameMap[K] {
  const element = document.createElementNS(SVG, tag)
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, `${value}`)
  element.append(...children)
  return element
}

/** Empty containers other plugins may fill. Core's `.ipe-slot` style hides an empty one. */
export function createSlots<K extends string>(block: string, names: readonly K[]) {
  const slots = {} as Record<K, HTMLElement>
  for (const name of names) {
    slots[name] = el('div', `ipe-slot ${block}__slot ${block}__slot--${name}`)
    slots[name].dataset.ipeSlot = name
  }
  return slots
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag)
  if (className) element.className = className
  element.append(...children)
  return element
}

/** A link of the window; it opens a new tab, so the window stays */
export function textLink(href: string, text: string, className = ''): HTMLAnchorElement {
  const link = el('a', className, text)
  link.href = href
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  return link
}

/**
 * Run `action` on a plain left click instead of following the link. The link stays a normal one
 * for modifier keys and other buttons, and when `action` returns false.
 */
export function onPlainClick(link: HTMLAnchorElement, action: () => boolean): void {
  link.addEventListener('click', (event) => {
    if (isPlainClick(event) && action()) event.preventDefault()
  })
}

export const isPlainClick = (event: MouseEvent) =>
  !(event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)

/** Text of HTML from the API. A document made by DOMParser runs no scripts and loads nothing. */
export function plainText(html: string): string {
  return new DOMParser().parseFromString(html, 'text/html').body.textContent!.trim()
}
