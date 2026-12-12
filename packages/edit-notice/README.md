# Edit Notice

Shows a collapsible edit notice above the Quick Edit editor when the wiki defines one.
Like InPageEdit v2, it checks both `MediaWiki:Editnotice-<namespace ID>` and
`MediaWiki:Editnotice-<namespace ID>-<page name without namespace>`. The notices
are rendered together in the context of the page being edited. This does not
emulate notices injected by site-specific JavaScript or other extensions.

在快速编辑框上方显示可展开的编辑提示。沿用 IPE 2 的命名空间级和页面级提示规则，
按实际编辑的页面渲染；未设置提示时不显示。不会模拟站点脚本或其他扩展另外注入的提示。
