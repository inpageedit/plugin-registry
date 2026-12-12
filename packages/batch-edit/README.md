# Quick Batch Edit / 快速批量编辑

Open Quick Batch Edit from the IPE toolbox. Paste existing article titles (one per line), enter the exact text to find and its replacement, and preview each affected page before selecting which changes to save. Matching is case-sensitive and literal, not a regex. Leave the replacement empty to remove matches. Missing, protected, non-wikitext, redirect and unchanged pages are skipped. The plugin never creates or follows redirects.

Writes require explicit confirmation and by default run one at a time against the previewed revisions, with a 3-second interval (0 means no added wait). The first failure (including edit conflicts, rate limits or an unconfirmed result) stops the batch without automatically retrying. Stop halts the preview or save queue after the in-flight requests; the list distinguishes confirmed edits, unconfirmed edits and unsent pages. Expand a preview to see up to 100 matches at a time. The limit is 50 articles, or 500 with `apihighlimits`.

从 IPE 工具盒打开「快速批量编辑」。每行填一个本站已有条目的标题，填写要查找和替换的原文，预览每页改动后勾选要保存的页面。区分大小写，只做字面匹配，不支持正则；替换留空即删掉匹配内容。跳过不存在、受保护、重定向、非 wikitext 及无需修改的页面。

确认后默认按预览时的版本逐页串行保存，间隔 3 秒（设为 0 则不额外等待）。遇到冲突、限流或结果不明即停，不自动重试。点击「停止」会等已发出的请求结束，不再发出后续请求。列表会区分已确认保存、未确认保存和未发送的编辑。展开预览时，每次最多显示 100 处匹配。普通账号每批最多 50 页，有 `apihighlimits` 可选 500 页。
