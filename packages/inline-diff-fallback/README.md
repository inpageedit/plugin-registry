# Inline Diff Fallback / 单栏差异兼容

Shows a single-column **source** diff in Quick Diff and the Quick Edit diff tab when you choose Inline and the wiki only returns a side-by-side wikitext diff. It reuses the existing result, keeps word-level marks and line labels, and makes no additional requests. Native inline, side-by-side mode and nonstandard diffs are unchanged.

Requires IPE-N core 1.1.1 or later (before 2.0.0), with the `quick-diff-ui/before-render` hook from [core PR #255](https://github.com/inpageedit/inpageedit-next/pull/255).

选择单栏后，若站点只支持双栏源码差异，本插件会在显示前重新排成单栏，保留行号和字词增删标记，不额外请求 API。不改变原生单栏、用户主动选择的双栏或特殊差异。需要 IPE-N core 1.1.1 或更新版本（低于 2.0.0）。
