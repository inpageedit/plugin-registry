# Quick Batch Move / 快速批量移动

Open the IPE toolbox and paste one old/new title pair per line, using a tab or a spaced arrow (`Old page → New page` or `Old page -> New page`). Preview the mapping, then confirm. Source pages must exist and every destination must be missing. Duplicates, chains and swaps are rejected. Files, MediaWiki pages and special pages are not supported.

By default, moves are serialized, preserve normal redirects, and do not include talk pages or subpages. A failed or uncertain move stops the batch with no automatic retry. The plugin rechecks each pair immediately before sending, but MediaWiki has no atomic “target must still be missing” option: a redirect created in the intervening window may be overwritten by MediaWiki. Limits are 50 pairs or 500 with `apihighlimits`; the standard serial interval is 0–60 whole seconds, default 3.

在 IPE 工具盒打开，每行用 Tab 或两侧带空格的 `→` 或 `->` 填一对标题，预检后确认。拒绝已有目标、重复、链式移动或互换；不处理文件、MediaWiki 页面及特殊页。默认逐页串行，保留重定向，不自动移动讨论页或子页面。普通串行间隔默认 3 秒，可设 0–60 的整数，权限上限为 50／500 对。每次移动前再次预检；MediaWiki 无原子防覆盖选项，仍可能覆盖刚在复查后创建的重定向。失败或结果不明即停，不自动重试。
