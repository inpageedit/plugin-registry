# Remote Preferences / 远程首选项

安装插件后，在 InPageEdit 设置的「常规」中找到「远程首选项」，填写同一个公开 HTTPS JSON 地址并刷新。在多个 Wiki 使用时，每个 Wiki 启用插件并设定该地址，以后修改 JSON 即可，无需重新导入。若多个 Wiki 共用个人 JS，也可使用现有的 `ctx.preferences.lock('remotePreferences', { url: 'https://example.org/ipe.json' })` 固定地址；这不会代替安装插件。

JSON 使用设置面板导出的扁平格式，例如：

```json
{
  "theme.theme": "dark",
  "quickEdit.minor": true,
  "quickEdit.summary": "修正笔误"
}
```

仅锁定 `src/source.ts` 列出的内置设置。插件安装、启用状态、插件源、密钥等不会读取。不上传、不回写 JSON，也不永久覆盖本地设置。清空地址、停用或卸载插件后，刷新即可恢复本机设置。

- 使用直接返回 JSON 的 HTTPS 地址，不走 MediaWiki Action API；跨站地址须允许匿名 CORS，不接受重定向。
- IPE 启动不等网络。成功结果缓存 15 分钟；缓存过期仍先应用旧值，再在后台刷新，刷新结果在下次加载时应用。首次成功拉取才锁定，失败时使用本地设置；失败后 1 分钟内不重复请求。
- 已经打开的编辑窗口不保证重新读取所有选项。缓存不会跨 Wiki 或用户共享。
