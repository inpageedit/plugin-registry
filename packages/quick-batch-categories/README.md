# Quick Batch Categories / 快速批量分类

Open the IPE toolbox on a category page to select its direct members. Review and explicitly confirm up to 50 edits (500 with the wiki’s `apihighlimits` right) to add another category, replace the current category, or remove it. The plugin does not require or modify Quick Cat.

Moves and removals only rewrite a single standalone category link. Replacement preserves its sort key. A source category link on a line with another category link, such as `[[Category:A]] [[Category:B]]`, is not replaced or removed. The wiki must confirm the exact category membership change before an edit is offered; indirect categories, redirects, template pages and inaccessible pages are skipped. Saves run one at a time against the reviewed revisions and stop on the first unconfirmed result. Preview and save show progress and can be stopped without interrupting the current request.

在分类页打开 IPE 工具盒，选择最多 50 个直接成员；有本站 `apihighlimits` 权限时可选 500 个。支持新增分类、更换当前分类或从选中页移除当前分类。先预检并确认，再逐页保存。不要求安装 Quick Cat，也不修改它。

更换或移除只改一条独立成行的分类链接，更换保留排序键。如果当前分类链接与其他分类链接写在同一行（如 `[[Category:A]] [[Category:B]]`），则不会更换或移除该链接。预检请本站解析修改前后的分类；模板转嵌而来的分类不会被强行改写。跳过模板页、重定向及不可编辑页。保存遇冲突或结果不明即停，不会自动重发。预检和保存都会显示进度，可以停止后续请求，已发出的请求不受影响。

In the plugin settings, **Edit interval** accepts whole seconds from 0 to 60 (default: 3). It only waits between saves; a rate limit stops the batch without automatic retries.

在插件设置中可调整「编辑间隔」（0–60 秒的整数，默认 3 秒）。只在两次保存之间等待；遇到限流会停止批次，不自动重试。
