# Revision Usage

When editing an old revision in Quick Edit, uses the built-in **Templates** and **Images** tabs to show what that revision uses. The two tabs share an on-demand parse request while that revision is open. Images retain the built-in paged gallery, with current file thumbnails and metadata. Current revisions and backlinks are unchanged.

The result parses the saved source using templates available now, not historical versions of those templates. The plugin needs the Core `quick-usage/load` hook from [inpageedit-next #167](https://github.com/inpageedit/inpageedit-next/pull/167); without it, the built-in tabs keep their default behavior.

编辑旧修订时，在原生「模板」和「图片」选项卡显示该修订的用量。点开后才查询，两栏共用一次解析；图片继续用原生分页图库。解析使用当前可用的模板，并非历史快照。
