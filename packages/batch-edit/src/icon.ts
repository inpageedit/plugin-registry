const pathData = `
  M4 3h13a1.5 1.5 0 0 1 0 3H4a1.5 1.5 0 0 1 0-3
  M4 9h7a1.5 1.5 0 0 1 0 3H4a1.5 1.5 0 0 1 0-3
  M4 15h2a1.5 1.5 0 0 1 0 3H4a1.5 1.5 0 0 1 0-3
  M10 17l7-7 4 4-7 7-4.6.6z
  M18 9l.5-.5a2.83 2.83 0 0 1 4 4l-.5.5z
`

export function createListEditIcon(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.classList.add('ipe-icon', 'ipe-icon--list-edit')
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
