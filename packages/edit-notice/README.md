# Edit Notice

Shows a collapsible edit notice above the Quick Edit editor when the wiki
provides one. The plugin prefers VisualEditor's metadata response. It displays
namespace and page notices, plus recognized extension edit notices such as
FlaggedRevs, but not generic edit-page banners or permission warnings.

Where that metadata action is unavailable, the plugin queries the namespace
and the applicable page and ancestor messages using MediaWiki's title rules.
Long lookups use read-only POST, and deep hierarchies are queried in batches
with continuation support.
It renders these in one fallback parse in the target page's context, retaining
the standard notice classes. This path cannot obtain extension notices.
If the server confirms that VisualEditor is absent, the plugin skips subsequent
metadata probes for that wiki instance. Notice text itself is not cached.
The HTML renderer loads only when the server returns a relevant notice.

HTML is sanitized. Marked TemplateStyles rules are limited to the notice panel
in browsers supporting scoped CSS; unrelated stylesheets and scripts are not run.

在快速编辑框上方显示可展开的编辑提示。优先读取可视化编辑器返回的原生提示；
没有该接口时，按 MediaWiki 的命名空间、页面及父页规则查询并渲染，
但无法取得扩展添加的提示。
