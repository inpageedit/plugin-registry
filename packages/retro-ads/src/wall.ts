export function buildWall(ads: ReadonlyArray<{ src: string; alt: string; layout: string }>) {
  const wall = document.createElement('div')
  wall.className = 'ipe-retro-ads-wall'
  for (const { src, alt, layout } of ads) {
    const image = document.createElement('img')
    image.src = src
    image.alt = alt
    image.className = `ipe-retro-ads-${layout}`
    image.draggable = false
    wall.append(image)
  }
  return wall
}
