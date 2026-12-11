# Revision Usage

Adds an optional **Revision usage** tab to Quick Edit when editing an old revision. Opening the tab makes one MediaWiki parse request for both the template and file lists. It does not change the built-in usage tabs or query the current revision.

The result parses the saved source using the templates available now, not historical versions of those templates. File names link to the file pages without fetching extra thumbnail metadata.

在快速编辑旧修订时提供独立的「旧修订用量」选项卡。点开后才查询模板和文件；不改变内置选项卡。结果使用当前可用的模板解析旧修订，并非当时的完整快照。
