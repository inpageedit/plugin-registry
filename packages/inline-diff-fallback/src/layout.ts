const textTags = new Set(['div', 'span', 'ins', 'del', 'br'])

function copyTextMarkup(target: Node, source: Node) {
  for (const child of source.childNodes) {
    if (child.nodeType === 3) {
      target.appendChild(document.createTextNode(child.textContent ?? ''))
    } else if (child.nodeType === 1) {
      const tag = (child as Element).localName
      if (!textTags.has(tag)) return false
      const element = document.createElement(tag)
      if (!copyTextMarkup(element, child)) return false
      target.appendChild(element)
    }
  }
  return true
}

export function tableToInline(body: string): string | undefined {
  if (!body) return ''
  const template = document.createElement('template')
  template.innerHTML = '<table><tbody></tbody></table>'
  const table = template.content.querySelector('table')!
  table.tBodies[0]!.innerHTML = body
  if (!table.rows.length) return

  const output = document.createElement('div')
  output.className = 'ipe-inline-diff-fallback'
  const appendLine = (cell: HTMLTableCellElement, kind: 'deleted' | 'added' | 'context', sign: string) => {
    const line = document.createElement('div')
    line.className = `ipe-inline-diff-fallback-line mw-diff-inline-${kind}`
    const marker = document.createElement('span')
    marker.className = 'ipe-inline-diff-fallback-marker'
    marker.textContent = sign
    const text = document.createElement('div')
    if (!copyTextMarkup(text, cell)) return false
    line.append(marker, text)
    output.append(line)
    return true
  }

  for (const row of table.rows) {
    const cells = [...row.cells]
    if (cells.length && cells.every((cell) => cell.classList.contains('diff-lineno'))) {
      const header = document.createElement('div')
      header.className = 'mw-diff-inline-header'
      header.textContent = [...new Set(cells.map((cell) => cell.textContent?.trim()).filter(Boolean))].join(' / ')
      output.append(header)
      continue
    }

    if (cells.some((cell) => !cell.matches('.diff-marker, .diff-empty, .diff-context, .diff-deletedline, .diff-addedline'))) return
    if (cells.some((cell) => cell.classList.contains('diff-marker') && cell.childElementCount)) return
    const deleted = cells.find((cell) => cell.classList.contains('diff-deletedline'))
    const added = cells.find((cell) => cell.classList.contains('diff-addedline'))
    const context = cells.find((cell) => cell.classList.contains('diff-context'))
    if (deleted || added) {
      if (deleted && !appendLine(deleted, 'deleted', '−')) return
      if (added && !appendLine(added, 'added', '+')) return
    } else if (!context || !appendLine(context, 'context', '')) {
      return
    }
  }
  return output.outerHTML
}
