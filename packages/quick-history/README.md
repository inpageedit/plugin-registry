# Quick History

Opens a page's revision history in a window, without leaving the page. You can get there from:

- the toolbox, for the page you are on;
- the button after "history" links in the page content, such as those in Recent changes and User contributions;
- the **History** button of a Quick Diff window.

Each can be switched off in Preferences → Quick History.

In the window:

- **Compare**: `cur` and `prev` on each row compare it with the current or the previous revision. Or choose any two with the pins: drag them, click the dots, or focus one and use the arrow keys. Blue is the newer revision and red the older; they start on the latest two.
- **Edit**: start editing from any revision.
- **Older revisions**: loaded 20 at a time, on request.

Names, summaries and contents hidden by revision deletion are struck out, as on MediaWiki's history page. Requires InPageEdit 1.1.3.

Every button is a link to the wiki's own page, so Ctrl-click and middle-click open it as usual. A plain click uses Quick Diff or Quick Edit if that feature is on, and follows the link if it is off. The buttons after "history" links also need In-article Links to be on.

## 中文

在弹窗中查看页面的修订历史，不用离开当前页面。入口有三个：

- 工具盒里的按钮，查看当前页面的历史；
- 页面内容中「历史」链接（例如最近更改、用户贡献里的）后面的按钮；
- 快速差异窗口里的「历史」按钮。

每个入口都可以在 首选项 → 快速历史 里单独关闭。

在弹窗里可以：

- **对比**：点每行的「当前」「之前」，与当前版本或上一版本对比；也可以用图钉选任意两个版本：拖动图钉、点击圆点，或聚焦图钉后按上下键。蓝色是较新的版本，红色是较旧的版本，默认钉在最新的两个上。
- **编辑**：从任意一个版本开始编辑。
- **更早的版本**：每次加载 20 个，点击后才加载。

被版本删除功能隐藏的用户名、摘要和内容会以删除线显示，与 MediaWiki 的历史页面一致。需要 InPageEdit 1.1.3。

所有按钮都是指向站点原生页面的链接，Ctrl 点击、中键点击照常可用。直接点击时，如果快速差异或快速编辑已启用，就在弹窗中打开；已停用则跳转到原生页面。「历史」链接后面的按钮还需要启用「页内链」。

## For plugin developers

```ts
ctx.inject(['quickHistory'], (ctx) => {
  ctx.quickHistory.open({ title: 'Main Page' })
})

// Add something to the window. Slots: `notices` (above the list), `footer` (below it)
ctx.on('quick-history/opened', ({ options, slots }) => {
  const note = document.createElement('p')
  note.textContent = `Recent changes of ${options.title}`
  ctx.mount(slots.notices, note)
})
```
