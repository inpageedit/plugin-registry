const pathData = `
  M2 8V6a3 3 0 0 1 3-3h4l3 3h7a3 3 0 0 1 2.83 2z
  M2 10h20v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z
`

export function createFolderIcon(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.classList.add('ipe-icon', 'ipe-icon--folder')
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
