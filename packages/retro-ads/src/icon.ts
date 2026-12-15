const pathData = `
  M5 7h4L6 4a1.4 1.4 0 0 1 2-2l4 4 4-4a1.4 1.4 0 0 1 2 2l-3 3h4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3
  M6 10h8a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1
  M17 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0M17 16a1 1 0 1 0 2 0 1 1 0 1 0-2 0
`

export function createTvIcon(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.classList.add('ipe-icon', 'ipe-icon--tv')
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
