// DOM helpers: static SVG icons

// Filled: the toolbox button is a solid disc, so a stroke icon reads thin
const TAG_ICON_SVG = `
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
    fill="#ffffff" class="ipe-icon ipe-icon--tag">
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <path d="M11.172 2a3 3 0 0 1 2.121 .879l7.71 7.71a3.41 3.41 0 0 1 0 4.822l-5.592 5.592a3.41 3.41 0 0 1 -4.822 0l-7.71 -7.71a3 3 0 0 1 -.879 -2.121v-5.172a4 4 0 0 1 4 -4zm-3.672 3.5a2 2 0 0 0 -1.995 1.85l-.005 .15a2 2 0 1 0 2 -2" />
  </svg>
`

const INFO_ICON_SVG = `
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
    class="ipe-icon ipe-icon--info-circle">
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" />
    <path d="M12 9h.01" />
    <path d="M11 12h1v4h1" />
  </svg>
`

const PLUS_ICON_SVG = `
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
    class="ipe-icon ipe-icon--plus" aria-hidden="true">
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <path d="M12 5l0 14" />
    <path d="M5 12l14 0" />
  </svg>
`

// Parse via DOMParser (not innerHTML) to build the SVG from a static constant
function createSvgIcon(svg: string): HTMLElement {
  const doc = new DOMParser().parseFromString(svg.trim(), 'image/svg+xml')
  return doc.documentElement as unknown as HTMLElement
}

export const createTagIcon = () => createSvgIcon(TAG_ICON_SVG)
export const createInfoIcon = () => createSvgIcon(INFO_ICON_SVG)
export const createPlusIcon = () => createSvgIcon(PLUS_ICON_SVG)
