const pathData = `
  M7 5h10q4 0 5 6l1 5c.8 4.5-3.7 5.5-6 2l-1.5-2h-7L7 18C4.7 21.5.2 20.5 1 16l1-5q1-6 5-6
  M6 8h2v2h2v2H8v2H6v-2H4v-2h2z
  M16.5 9.5a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0
  M13.5 12.5a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0
`

export function createGamepadIcon(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.classList.add('ipe-icon', 'ipe-icon--gamepad')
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
