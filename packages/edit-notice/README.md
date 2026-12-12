# Edit Notice

When the wiki provides an edit notice, adds a warning button to the Quick Edit
tab bar. A one-line hint pops up once when the editor opens (without taking
focus) and goes away on an outside click or after a few seconds. The button, or
the hint, opens the notice in an IPE modal, painted with the wiki page's colors;
closing the editor closes it too. The plugin prefers VisualEditor's metadata response. It displays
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

页面有编辑提示时，在快速编辑的标签栏右侧加一个感叹号按钮。打开编辑框时弹出一行短提示（不抢焦点），
点击别处或几秒后自动消失；点感叹号或短提示，在 IPE 模态框里查看完整的编辑提示。优先读取可视化编辑器返回的原生提示；
没有该接口时，按 MediaWiki 的命名空间、页面及父页规则查询并渲染，
但无法取得扩展添加的提示。
