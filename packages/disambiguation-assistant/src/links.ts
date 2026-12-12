export interface Link {
  start: number
  end: number
  target: string
  label?: string
}

export type Normalize = (title: string) => string | undefined

// Do not rewrite links in templates, comments, quoted tag attributes or parser extension blocks.
const literalTag = /^(?:nowiki|pre|code|syntaxhighlight|source|math|gallery|ref|references|poem|templatedata|graph|score|timeline|hiero|chem|indicator|includeonly)$/i
const tagAt = /<\/?([a-z][\w-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*>/iy
function opaqueEnd(text: string, start: number): number {
  if (text.startsWith('<!--', start)) {
    const end = text.indexOf('-->', start + 4)
    return end < 0 ? text.length : end + 3
  }
  if (text[start] !== '<') return start
  tagAt.lastIndex = start
  const match = tagAt.exec(text)
  if (!match) return start
  if (match[0].startsWith('</') || match[0].endsWith('/>') || !literalTag.test(match[1])) return tagAt.lastIndex
  const closing = new RegExp(`</${match[1]}\\s*>`, 'gi')
  closing.lastIndex = tagAt.lastIndex
  return closing.test(text) ? closing.lastIndex : text.length
}

export function plainLinks(text: string): Link[] {
  const links: Link[] = []
  let templates = 0
  let depth = 0
  let linkStart = 0
  for (let i = 0; i < text.length;) {
    const end = opaqueEnd(text, i)
    if (end > i) { i = end; continue }
    if (text.startsWith('{{', i)) { templates++; i += 2; continue }
    if (text.startsWith('}}', i) && templates) { templates--; i += 2; continue }
    if (templates) { i++; continue }
    if (text.startsWith('[[', i)) {
      if (!depth) linkStart = i
      depth++
      i += 2
      continue
    }
    if (text.startsWith(']]', i) && depth) {
      depth--
      if (!depth) {
        const body = text.slice(linkStart + 2, i)
        const match = /^([^\[\]{}<>#|\r\n]+)(?:\|([^\[\]{}<>|\r\n]+))?$/.exec(body)
        if (match && !match[1].trim().startsWith(':') && (match[2] === undefined || match[2].trim())) {
          links.push({ start: linkStart, end: i + 2, target: match[1].trim(), label: match[2] })
        }
      }
      i += 2
      continue
    }
    i++
  }
  return links
}

export function linkCandidates(text: string, current: string, normalize: Normalize): string[] {
  const choices = new Set<string>()
  for (const link of plainLinks(text)) {
    // The first link of each bullet is the common disambiguation-page convention.
    if (!/^[\t ]*\*+[\t ]*$/.test(text.slice(text.lastIndexOf('\n', link.start - 1) + 1, link.start))) continue
    const title = normalize(link.target)
    if (title && title !== current) choices.add(title)
    if (choices.size >= 40) break
  }
  return [...choices]
}

export function applySelections(text: string, selections: Array<{ link: Link; target: string }>): string {
  let out = text
  for (const { link, target } of [...selections].sort((a, b) => b.link.start - a.link.start)) {
    const label = link.label ?? link.target.replace(/_/g, ' ')
    const replacement = target === label ? `[[${target}]]` : `[[${target}|${label}]]`
    out = out.slice(0, link.start) + replacement + out.slice(link.end)
  }
  return out
}
