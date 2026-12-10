export function buildWall(ads: readonly (readonly [string, string])[]) {
  const wall = document.createElement('div')
  wall.className = 'ipe-retro-ads-wall'
  for (const [src, alt] of ads) {
    const image = document.createElement('img')
    image.src = src
    image.alt = alt
    image.draggable = false
    wall.append(image)
  }
  return wall
}
