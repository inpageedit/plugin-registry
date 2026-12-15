# Quick Batch Edit / 快速批量编辑

Open Quick Batch Edit from the IPE toolbox. Paste existing page titles (one per line), enter the exact text to find and its replacement, and preview each affected page before selecting which changes to save. Matching is case-sensitive and literal, not a regex. Leave the replacement empty to remove matches. Missing, non-editable, non-wikitext and unchanged pages are skipped. Existing wikitext pages are eligible in any non-virtual namespace. To edit a redirect, enter its own title; the plugin edits that page and does not follow the redirect. The plugin never creates pages.

Writes require explicit confirmation and run one at a time against the previewed revisions. The first failure (including edit conflicts, rate limits or an unconfirmed result) stops the batch without automatically retrying. Stop halts the preview or save queue after the current request; the list distinguishes confirmed edits, unconfirmed edits and unsent pages. Expand a preview to see up to 100 matches at a time. The limit is 50 pages, or 500 with `apihighlimits`. The plugin setting **Default batch edit summary** pre-fills the summary field (default `[IPE-NEXT] Quick batch edit`), and **Edit interval** accepts integer seconds from 0 to 60 (default 3).

从 IPE 工具盒打开「快速批量编辑」。每行填一个本站已有页面的标题，填写要查找和替换的原文，预览每页改动后勾选要保存的页面。区分大小写，只做字面匹配，不支持正则；替换留空即删掉匹配内容。跳过不存在、不可编辑、非 wikitext 及无需修改的页面。支持任意非虚拟命名空间；输入重定向页标题时，只修改该页源码，不跟到目标页。不会新建页面。

确认后按预览时的版本逐页串行保存。遇到冲突、限流或结果不明即停，不自动重试。点击「停止」会等当前请求结束，不再发出后续请求。列表会区分已确认保存、未确认保存和未发送的编辑。展开预览时，每次最多显示 100 处匹配。普通账号每批最多 50 页，有 `apihighlimits` 可选 500 页。插件设置里的「默认批量编辑摘要」用于预填编辑摘要（默认 `[IPE-NEXT] Quick batch edit`），「编辑间隔」支持 0–60 秒的整数（默认 3 秒）。
