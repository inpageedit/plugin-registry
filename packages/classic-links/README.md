# Classic Links

Restore InPageEdit v2-style entries with four independent options (enabled by default):

- **Section headings:** show “ | Quick edit” beside the native edit link. Use the native MediaWiki divider independently of the quick-edit link on legacy markup, and preserve MediaWiki’s generated punctuation on newer skins.
- **Article content:** show “[Quick edit]” beside edit links, including red links if IPE is configured to decorate them. The brackets are independent of the link.
- **Diff revision headers:** display “(edit | Quick edit)” in the native edit parentheses on each side of the difference page. Controlled by `diffEditText`, independently of the section and article-content switches.
- **Native diff links:** open Quick Diff using the original diff links and history comparison buttons, without creating another visible icon. Modified clicks retain native navigation.

These options only affect the controls provided by InPageEdit. The existing quick-edit link next to Undo on a history page is left unchanged. They do not enable disabled core features or change native settings. Turning an option off restores that part of the original interface without affecting the other three.
