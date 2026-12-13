const pathData = `
  M12 5.6C8 1 1.5 3.5 1.5 9c0 4.5 4.8 8.4 9.5 11.7a1.7 1.7 0 0 0 2 0C17.7 17.4 22.5 13.5 22.5 9 22.5 3.5 16 1 12 5.6Z
`

export function createHeartIcon(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.classList.add('ipe-icon', 'ipe-icon--heart')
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
