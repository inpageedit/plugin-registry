export type Child = Node | string | null | undefined | false | 0

/** Create an element. Strings become text nodes, so wiki data is never parsed as HTML. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<Omit<HTMLElementTagNameMap[K], 'style'>> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = Object.assign(document.createElement(tag), props)
  el.append(...children.filter((child): child is Node | string => !!child))
  return el
}
