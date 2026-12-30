# Popover

Hover a link in the page content and a card opens with its title, **Open** and **Open in new tab**. Known kinds of links get more:

| Link | Preview | Actions |
| --- | --- | --- |
| Page | excerpt, image, last edit, size, protection | edit, history, what links here |
| User, talk page, contributions | groups, edit count, registration, block | user page, talk, contributions |
| File (also from a shared repository) | thumbnail, description, dimensions, type, uploader | original file, file usage, history, edit description |
| Diff (needs Quick Diff) | summary and changed lines | full diff, history |

Actions are ordinary links to MediaWiki's own pages. A plain click opens Quick Edit, Quick Usage or Quick Diff instead while that feature is on.

Each kind can be switched off in Preferences → In-article Links, where the delay is set too. Embedded images, links to a section of the same page and links to an action (`action=edit`, `action=history`…) get no card. Cards need a pointer that can hover, or keyboard focus.

**Not compatible with the Popups extension (Page Previews) or similar gadgets such as Navigation popups.** They react to the same links, so using them together is not recommended.

Excerpts and images come from TextExtracts and PageImages. On a wiki without them they are read from the wikitext of the lead section, so an inline template may leave odd text behind.

## Extending

Everything beyond the title and the two links is added through the same API that other plugins use.

**Add a section or actions.** The card is open already; a spinner shows until `render` settles. Registrations go away with the plugin.

```js
export default {
  name: 'my-plugin',
  inject: ['popover', 'api'],
  apply(ctx) {
    ctx.popover.register({
      id: 'my-rating', // unique
      // What render() needs, or null for links that are not yours. No requests here.
      match: (link) => link.title?.getPrefixedText() ?? null,
      // Return nothing to add nothing
      async render(title) {
        const rating = await loadRating(ctx, title)
        return {
          body: [`Rating: ${rating}`], // nodes, or strings shown as plain text
          actions: [{ id: 'my-rate', label: 'Rate', href: ctx.getUrl(title, { action: 'rate' }) }],
        }
      },
    })
  },
}
```

**Take over an action.** Listen to `popover/action` and return `true`; the link is then not followed. Clicks with a modifier key or the middle button always stay with the browser.

```js
ctx.on('popover/action', ({ id, title, href, event }) => {
  if (id !== 'history') return
  openMyHistory(title)
  return true
})
```

Action ids: `edit`, `history`, `backlinks`, `user-page`, `talk`, `contributions`, `original-file`, `file-usage`, `description-page`, `diff`.

**From a wiki script** (`common.js`, gadget):

```js
;(window.__IPE_MODULES__ = window.__IPE_MODULES__ || []).push({
  name: 'site-note',
  inject: ['popover'],
  apply: function (ctx) {
    ctx.popover.register({
      id: 'site-note',
      match: function (link) {
        return link.title && link.title.getNamespaceId() === 4 ? true : null
      },
      render: function () {
        return { body: ['Project page'] }
      },
    })
  },
})
```

**Stable CSS**: `.ipe-popover`, `.ipe-popover__title`, `__links`, `__body` (one per section, with `data-provider="<id>"`), `__actions` (its links have `data-action="<id>"`). To reuse the look inside a section: `__image`, `__text`, `__facts`.

---

鼠标停在正文里的链接上，会弹出一张卡片：标题、「打开」和「在新标签页打开」。页面、用户、文件和差异链接还有预览和操作：

- 操作都是指向 MediaWiki 原版页面的普通链接。启用了快速编辑、使用情况、快速差异时，直接点击会打开对应的 IPE 窗口；按住修饰键或用中键点击，始终由浏览器处理。
- 每种预览都可以在 首选项 → 页内链 里单独关闭，弹出延迟也在那里设置。
- 正文里嵌入的图片、同一页内的章节链接、操作链接（`action=edit`、`action=history` 等）不弹卡片。
- **与 Popups 扩展（页面预览）及 Navigation popups 等类似的小工具不兼容**：它们响应的是同一批链接，不建议同时开启。
- 摘要和图片优先用 TextExtracts、PageImages；wiki 没装这两个扩展时，从首段源代码里提取，行内模板可能留下零碎文字。

扩展方式（加一段内容、加操作、接管某个操作）见上面的示例；内置的四种预览用的是同一套公开接口。
