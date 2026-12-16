// Keep each insertion in the skin's native action region, not its sticky-header copy.
const selector = [
  '#ca-edit[href]', '#ca-edit a[href]',
  '#ca-edit-source[href]', '#ca-edit-source a[href]',
  '#ca-create[href]', '#ca-create a[href]',
  '#ca-moeskin-edit[href]',
  '#ca-ve-edit[href]', '#ca-ve-edit a[href]',
].join(', ')

export function editAnchors(): HTMLAnchorElement[] {
  const { classList } = document.body
  const scopes = classList.contains('skin-citizen')
    ? ['.citizen-page-actions #p-views']
    : classList.contains('skin-timeless')
      ? ['#mw-page-header-links #p-views', '#p-views']
      : classList.contains('skin-vector-2022') || classList.contains('skin-vector')
        ? ['#p-views', '#p-cactions']
        : []
  const anchors = scopes.flatMap((scope) =>
    Array.from(document.querySelector(scope)?.querySelectorAll<HTMLAnchorElement>(selector) ?? [])
  )
  if (classList.contains('skin-monobook') && classList.contains('skin--responsive') &&
      window.matchMedia('(max-width: 550px)').matches) {
    return Array.from(document.querySelectorAll<HTMLAnchorElement>(
      '#ca-edit-mobile[href], #ca-edit-mobile a[href]'
    ))
  }
  const sourceFirst = (a: HTMLAnchorElement) => Number(!!a.closest('#ca-ve-edit'))
  if (classList.contains('skin-moeskin')) {
    // MoeSkin can render duplicate action IDs in the header and the side toolbar.
    return [...document.querySelectorAll<HTMLAnchorElement>(selector)]
      .filter((anchor) => anchor.getClientRects().length > 0)
      .sort((a, b) => Number(b.classList.contains('page-tool-link')) -
        Number(a.classList.contains('page-tool-link')) || sourceFirst(a) - sourceFirst(b))
  }
  return [...new Set([...anchors, ...document.querySelectorAll<HTMLAnchorElement>(selector)])]
    .sort((a, b) => sourceFirst(a) - sourceFirst(b))
}

type Layout = 'citizen' | 'minerva' | 'timeless' | 'list' | 'inline'

export function editPlacement(anchor: HTMLAnchorElement) {
  const nativeItem = anchor.closest('li') ?? anchor
  const citizenViews = anchor.closest('.citizen-page-actions #p-views')
  if (citizenViews) return { reference: citizenViews, nativeItem, layout: 'citizen' as Layout }
  const layout: Layout = nativeItem.classList.contains('page-actions-menu__list-item')
    ? 'minerva'
    : document.body.classList.contains('skin-timeless') && anchor.closest('.tools-inline')
      ? 'timeless'
      : nativeItem === anchor ? 'inline' : 'list'
  const vectorOverflow =
    document.body.classList.contains('skin-vector-2022') &&
    window.matchMedia('(max-width: 719.98px)').matches &&
    anchor.closest('#p-views') &&
    document.querySelector(
      '#p-cactions:not([hidden]):is(:not(.emptyPortlet), .vector-has-collapsible-items) ul'
    )
  // In narrow Vector the views bar can be hidden; leave a reachable entry in More.
  return { reference: nativeItem, nativeItem, layout, overflow: vectorOverflow || undefined }
}

function addIcon(link: HTMLAnchorElement, label: string, lead: boolean, keepText = false) {
  const ns = 'http://www.w3.org/2000/svg'
  const icon = document.createElementNS(ns, 'svg')
  icon.setAttribute('viewBox', '0 0 24 24')
  icon.setAttribute('width', '20')
  icon.setAttribute('height', '20')
  icon.setAttribute('aria-hidden', 'true')
  icon.setAttribute('fill', 'none')
  icon.setAttribute('stroke', 'currentColor')
  icon.setAttribute('stroke-width', '1.75')
  icon.setAttribute('stroke-linecap', 'round')
  icon.setAttribute('stroke-linejoin', 'round')
  const path = document.createElementNS(ns, 'path')
  path.setAttribute('d', lead
    ? 'M4 5h16M4 9h16M4 13h9M4 17h5'
    : 'M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4m9-13 4 4')
  icon.append(path)
  link.setAttribute('aria-label', label)
  link.title = label
  if (keepText) {
    const text = document.createElement('span')
    text.textContent = label
    link.replaceChildren(icon, text)
  } else {
    link.replaceChildren(icon)
  }
  return icon
}

export interface MoeSkinPageTools {
  addPageToolsButton(icon: string, tooltip: string): ArrayLike<unknown>
}

export function mountActions(
  placement: ReturnType<typeof editPlacement>,
  links: HTMLAnchorElement[],
  moeSkinTools?: MoeSkinPageTools,
): HTMLElement[] {
  const { reference, nativeItem, layout, overflow } = placement
  const isLead = (link: HTMLAnchorElement) => link.classList.contains('ipe-page-action-edit-lead')
  if (layout === 'inline') {
    // MoeSkin hides the side toolbar on narrow screens. Its header has room for icons only.
    if (nativeItem.matches('.skin-moeskin .edit-button-group .n-button-group > .n-button')) {
      for (const link of links) {
        const icon = addIcon(link, link.textContent ?? '', isLead(link))
        const slot = document.createElement('span')
        slot.className = 'n-button__icon'
        slot.style.margin = '0'
        slot.append(icon)
        link.replaceChildren(slot)
        link.classList.add(...nativeItem.classList)
      }
      reference.after(...links)
      return links
    }
    const mounted = nativeItem.classList.contains('page-tool-link')
      ? links.map((link) => {
          const label = link.textContent ?? ''
          const icon = addIcon(link, label, isLead(link))
          // The factory adds the scope and tooltip markup used by MoeSkin's own styles.
          let button: unknown
          try {
            button = moeSkinTools?.addPageToolsButton(icon.outerHTML, label)?.[0]
          } catch {
            // If the skin cannot create the control, keep our own themed link.
          }
          if (button instanceof HTMLAnchorElement) {
            button.removeAttribute('id')
            button.classList.add(...link.classList)
            button.href = link.href
            button.setAttribute('aria-label', label)
            button.onclick = link.onclick
            return button
          }
          link.classList.add('page-tool-link', 'ipe-page-action-moeskin')
          return link
        })
      : links
    // Move only our own buttons after the selected edit link, not every matching ID.
    reference.after(...mounted)
    return mounted
  }
  const items = links.map((link) => {
    const item = document.createElement('li')
    for (const name of ['mw-list-item', 'vector-tab-noicon', 'toggle-list-item', 'page-actions-menu__list-item']) {
      if (nativeItem.classList.contains(name)) item.classList.add(name)
    }
    if (document.body.classList.contains('skin-vector-2022')) item.classList.add('vector-tab-noicon')
    if (layout === 'citizen' || layout === 'minerva') {
      const label = link.textContent ?? ''
      link.classList.add('cdx-button', 'cdx-button--fake-button', 'cdx-button--fake-button--enabled',
        'cdx-button--weight-quiet', 'cdx-button--icon-only')
      link.classList.add(layout === 'citizen' ? 'citizen-cdx-button--size-large' : 'cdx-button--size-large')
      addIcon(link, label, isLead(link))
    } else if (layout === 'timeless') {
      link.classList.add('ipe-page-action-timeless')
      addIcon(link, link.textContent ?? '', isLead(link), true)
    } else if (document.body.classList.contains('skin-vector-2022')) {
      const label = document.createElement('span')
      label.textContent = link.textContent
      link.replaceChildren(label)
    }
    item.append(link)
    return item
  })
  if (layout === 'citizen') {
    // Do not split Citizen's merged VE/source controls or let its mobile code
    // relocate and later restore our disposable items from the views portlet.
    const group = document.createElement('nav')
    group.className = 'mw-portlet ipe-page-action-group'
    group.setAttribute('aria-label', links[0].getAttribute('aria-label') ?? '')
    const list = document.createElement('ul')
    list.className = 'citizen-menu__content-list'
    list.append(...items)
    group.append(list)
    reference.after(group)
    return [group]
  }
  if (overflow) overflow.prepend(...items)
  else reference.after(...items)
  return items
}
