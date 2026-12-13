const arrow = 'h10v-1.5a1 1 0 0 1 1.6-.8l5 3.5a1 1 0 0 1 0 1.6l-5 3.5a1 1 0 0 1-1.6-.8v-1.5H4a2 2 0 0 1 0-4'
const pathData = `M4 4.5${arrow} M4 15.5${arrow}`

export function createMoveRowsIcon(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.classList.add('ipe-icon', 'ipe-icon--move-rows')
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
