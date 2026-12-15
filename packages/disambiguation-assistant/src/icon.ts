const pathData = `
  M9 6l2.5-2.5a6.36 6.36 0 0 1 9 9L18 15a1.6 1.6 0 0 1-2.25-2.25l2.5-2.5a3.18 3.18 0 0 0-4.5-4.5l-2.5 2.5A1.6 1.6 0 0 1 9 6
  M15 18l-2.5 2.5a6.36 6.36 0 0 1-9-9L6 9a1.6 1.6 0 0 1 2.25 2.25l-2.5 2.5a3.18 3.18 0 0 0 4.5 4.5l2.5-2.5A1.6 1.6 0 0 1 15 18
  M8 14l6-6a1.42 1.42 0 0 1 2 2l-6 6a1.42 1.42 0 0 1-2-2
`

export function createLinkIcon(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.classList.add('ipe-icon', 'ipe-icon--link')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('width', '24')
  svg.setAttribute('height', '24')
  svg.setAttribute('fill', 'currentColor')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS(ns, 'path')
  path.setAttribute('fill-rule', 'evenodd')
  path.setAttribute('d', pathData)
  svg.append(path)
  return svg
}
