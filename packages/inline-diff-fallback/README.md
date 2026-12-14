# Inline Diff Fallback / 单栏差异兼容

Shows a single-column **source** diff in Quick Diff and the Quick Edit diff tab when you choose Inline and the wiki only returns a side-by-side wikitext diff. It reuses the existing result, keeps word-level marks and line labels, and makes no additional requests. Native inline, side-by-side mode and nonstandard diffs are unchanged.

Requires an IPE-N core release containing [core PR #255](https://github.com/inpageedit/inpageedit-next/pull/255) and its `quick-diff-ui/before-render` hook; 1.1.0 does not contain it.

选择单栏后，若站点只支持双栏源码差异，本插件会在显示前重新排成单栏，保留行号和字词增删标记，不额外请求 API。不改变原生单栏、用户主动选择的双栏或特殊差异。需要包含 #255 的 core 版本。
