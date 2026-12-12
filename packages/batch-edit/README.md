# Quick Batch Edit / 快速批量编辑

Open Quick Batch Edit from the IPE toolbox. Paste existing article titles (one per line), enter the exact text to find and its replacement, and preview each affected page before selecting which changes to save. Matching is case-sensitive and literal, not a regex. Leave the replacement empty to remove matches. Missing, protected, non-wikitext, redirect and unchanged pages are skipped. The plugin never creates or follows redirects.

Writes require explicit confirmation and run one at a time against the previewed revisions. The first failure (including edit conflicts, rate limits or an unconfirmed result) stops the batch without automatically retrying. Closing the window stops queued edits; a request already sent may still complete. The limit is 50 articles, or 500 with `apihighlimits`. The plugin setting **Edit interval** accepts integer seconds from 0 to 60 (default 3).

从 IPE 工具盒打开「快速批量编辑」。每行填一个本站已有条目的标题，填写要查找和替换的原文，预览每页改动后勾选要保存的页面。区分大小写，只做字面匹配，不支持正则；替换留空即删掉匹配内容。跳过不存在、受保护、重定向、非 wikitext 及无需修改的页面。

确认后按预览时的版本逐页串行保存。遇到冲突、限流或结果不明即停，不自动重试。关窗可停止尚未发出的编辑，但已发出的请求仍可能完成。普通账号每批最多 50 页，有 `apihighlimits` 可选 500 页。插件设置里的「编辑间隔」支持 0–60 秒的整数，默认 3 秒。
