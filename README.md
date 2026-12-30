# @inpageedit/plugin-registry

InPageEdit 官方插件注册表

<https://registry.ipe.wiki/>

## 📦 项目简介

这个项目是 InPageEdit 的官方插件注册中心，用于托管和分发各种 InPageEdit 插件。项目会自动构建插件并生成插件注册表，供 InPageEdit 主程序使用。

## 🌿 v1 与 v2

本仓库只维护 InPageEdit 1.0 的插件（registry v2）。InPageEdit 0.19 的插件（registry v1）已归档：构建产物原样冻结在 [`legacy-v1`](https://github.com/inpageedit/plugin-registry/tree/legacy-v1) 分支，不再更新，也不修 bug。确有需要的 backport 向该分支提 PR，见其 README。

部署后的 `dist` 分支（即 <https://registry.ipe.wiki/>）结构：

```
/
├── registry.v1.json          # 来自 legacy-v1 分支（0.19 读取），base_url 为 ./legacy-v1/
├── registry.v1.schema.json
├── legacy-v1/<id>/...        # 冻结的 v1 插件文件
├── i18n/                     # 冻结的 0.19 界面语言包（0.19 固定读取 /i18n/index.json）
├── index.html
├── registry.v2.json          # 由 packages/ 构建（1.0 读取），base_url 为 ./v2/
└── v2/<id>/...               # v2 插件文件
```

`public/` 中的文件原样复制到 `dist`；`pnpm build` 从上游 fetch `legacy-v1` 分支并解压到 `dist`（需要联网，取不到时构建失败），其余由构建生成。v2 插件文件必须放在 `v2/` 下：0.19 会把 `registry.v1.json` 缓存一天，旧缓存仍按根目录解析插件路径，根目录如果出现 1.0 插件会被 0.19 载入。

镜像：`https://cdn.jsdelivr.net/gh/inpageedit/plugin-registry@dist/registry.v2.json`。

部署由 `.github/workflows/deploy-dist.yml` 完成：推送 `master` 时构建并推送到 `dist` 分支。

每个插件在注册表中只有当前版本：IPE 的版本不满足插件的 `peerDependencies` 时，插件市场停用它，不回退到旧版本。

### Fork 本仓库

`pnpm build` 默认从本仓库上游拉取 `legacy-v1` 分支，fork 出来自建注册表时，站点会带上官方的 0.19 文件。按需修改 `scripts/build.ts`：

- 不需要 0.19 文件：删掉 `main()` 里的 `extractLegacyFiles()` 调用。
- 有自己的 0.19 文件：把 `LEGACY_REPO`、`LEGACY_BRANCH` 改成你的仓库和分支。

## 🗂️ 项目结构

```
.
├── packages/          # 插件源代码目录
│   ├── _boilerplate/  # 插件模板（用于创建新插件）
│   └── */             # 插件源代码目录
├── scripts/           # 构建脚本
│   ├── build.ts       # 主构建脚本，输出 dist/registry.v2.json 与 dist/v2/
│   ├── validate.ts    # 校验构建产物
│   └── new.ts         # 创建新插件脚本
├── public/            # 开发服务器的插件浏览器页面
├── dist/              # 构建输出目录
└── registry-templates/ # 注册表模板与 $ipe 字段的 JSON Schema
```

## 🚀 快速开始

### 安装依赖

```bash
pnpm install
```

插件依赖 `@inpageedit/core@^1.0.0-alpha.0`（只用于类型）。

### 创建新插件

```bash
pnpm run new
```

根据提示输入插件信息即可创建一个新的插件。插件按 InPageEdit 1.0 的 API 编写，见[迁移到 InPageEdit 1.0](https://www.ipe.wiki/development/migration-1.0) 和[插件开发文档](https://www.ipe.wiki/development/)。

### 全局开发服务器

启动全局开发服务器，实时预览插件列表和调试插件：

```bash
pnpm dev
```

开发服务器启动后，你可以：

1. **访问 <http://localhost:1029/> 查看插件浏览器**  
   实时查看所有插件的信息，包括名称、版本、描述、入口文件等
2. **将本地注册表添加到 InPageEdit 1.0**  
   在插件市场的「插件源（高级）」中添加以下注册表地址：

   ```
   http://localhost:1029/registry.v2.json
   ```

   这样你就可以直接在 InPageEdit 中加载和测试本地开发的插件，获得更好的开发体验。

3. **实时更新**
   - 修改插件代码后，刷新页面即可看到最新的插件列表
   - 添加新插件或修改 `package.json` 后，注册表会自动更新
   - 无需重启开发服务器

> **提示**：
>
> - 开发服务器会直接使用 `src/` 目录下的源文件，而不是 `dist/` 目录下的构建产物，方便实时调试。
> - 建议在 `package.json` 的 `$ipe.dev_loader` 中明确指定开发环境的入口文件和样式文件，避免路径猜测可能产生的问题。详见下方的[插件配置](#插件配置)。

### 构建项目

```bash
pnpm run build
```

此命令会：

1. 构建所有插件
2. 把每个插件的 `package.json` 和 `files` 复制到 `dist/v2/<id>/`
3. 把插件的 `README.md` 编译成 `dist/v2/<id>/index.html`，见[插件文档](#插件文档)
4. 生成插件注册表 `dist/registry.v2.json`，并按 1.0 插件市场的 schema 校验

`pnpm run validate` 再检查一遍 `dist/registry.v2.json` 的格式和它引用的每个文件是否存在。

### 清理构建产物

```bash
pnpm run clean
```

## 📝 开发指南

### 插件开发

1. 使用 `pnpm run new` 创建新插件，包名为 `ipe-plugin-<name>`
2. 在 `packages/[plugin-name]/src/` 中编写插件代码
3. 在 `packages/[plugin-name]/package.json` 中配置插件信息
4. 运行 `pnpm run build` 构建插件

> [!IMPORTANT]
> `packages/` 下的目录名就是插件的永久 id：它是注册表条目的 `id`、线上文件路径 `v2/<id>/`，也是用户安装记录的 key（`<registry>#<id>`）。插件发布后不要改目录名，否则已安装的用户会静默失去这个插件。显示名、包名可以随意改。

插件的入口 `export default` 一个 Cordis 插件（函数、`{ name, inject, apply }` 对象或类）。从 `@inpageedit/core` 只做 `import type`：插件构建时会打包所有导入的模块，值导入会把整个 core 打进插件。界面文字放在插件自己的 `src/locales/*.json` 中，用 `ctx.i18n.define()` 注册。

> [!TIP]
> 用 AI 助手写插件时，让它先读 `@inpageedit/core` 随包发布的 skills：入门 `node_modules/@inpageedit/core/skills/inpageedit/SKILL.md`，速查 `node_modules/@inpageedit/core/skills/inpageedit-cheatsheet/SKILL.md`。IPE 1.0 的插件 API 与 0.19 和网上的大多数示例不同，不读的话 AI 很容易写出 0.19 的代码。本仓库的 `AGENTS.md` 已经写明了这一点。

#### 路径别名

在插件开发中，尽量**不要使用路径别名**，否则全局开发服务器可能会无法正确解析插件路径。

开发服务器预设了别名 `@`：`packages/[plugin-name]/src/` 目录。如果你想使用其他别名，可能需要自行配置打包器选项，**这些别名在全局开发服务器不可用**。

### 插件配置

每个插件的 `package.json` 需要包含以下字段：

```json
{
  "name": "ipe-plugin-name",
  "version": "1.0.0",
  "description": "插件描述",
  "author": "作者名称",
  "contributors": ["贡献者名称"],
  "license": "MIT",
  "peerDependencies": {
    "@inpageedit/core": "^1.0.0-alpha.0"
  },
  "$ipe": {
    "name": "插件显示名称",
    "description": "插件详细描述",
    "categories": ["editor"],
    "i18n": {
      "zh-hans": { "name": "插件显示名称（简体）", "description": "插件描述（简体）" }
    },
    "loader": {
      "kind": "module",
      "entry": "dist/index.mjs",
      "styles": ["dist/style.css"],
      "main_export": "default"
    },
    "dev_loader": {
      "entry": "src/index.ts",
      "styles": ["src/style.scss"]
    }
  }
}
```

> **提示**：项目已在 `.vscode/settings.json` 中配置了 JSON Schema，在 VS Code 中编辑 `packages/*/package.json` 时会自动启用 `$ipe` 字段的智能提示和验证功能。Schema 定义位于 `registry-templates/ipe-package.schema.json`。

#### 配置字段说明

- **`peerDependencies`**（必需）：插件兼容的 InPageEdit 版本。只用 engine 能力的插件可以写 `@inpageedit/engine`。插件市场按 npm 规则比较版本，`^1.0.0` 不匹配 `1.0.0-alpha.0` 这样的预发布版本，所以写 `^1.0.0-alpha.0`（匹配 1.0 的预发布版和之后所有 1.x）。缺少它时构建失败。

- **`contributors`**（可选）：贡献者，写法与 npm 相同（字符串或 `{ "name", "url" }`）。插件市场只显示名字，列在 `author` 之后，同名只显示一次。

- **`loader`**：生产环境的加载器配置（必需）

  - `kind`: 加载器类型，可选值：`'module'`、`'umd'`、`'autoload'`、`'styles'`
  - `entry`: 入口文件路径（相对于插件根目录）
  - `styles`: 样式文件路径数组（可选）
  - `main_export`: 主导出名称（可选，默认 `'default'`）

- **`categories`**：分类，最相关的放在前面。已知值为 `editor`、`toolbox`、`administration`、`theme`、`language-pack`、`fun`（`skin` 视作 `theme`），插件市场和注册表首页把插件列在它所有的已知分类下；其他值按原样显示，筛选时归入「其他」。注册表条目的 `categories` 原样复制它，`category` 取第一项（1.0.x 的旧版 IPE 只读 `category`）。

- **`i18n`**（可选）：按语言代码（`zh-hans`、`zh-hant`、`ja`…）给出本地化的 `name`、`description`，原样复制到注册表条目的 `i18n`。插件市场按当前界面语言的回退链取第一个有该字段的语言，都没有时用 `name`、`description`。

- **`dev_loader`**：开发环境的加载器配置（可选）
  - `entry`: 开发环境的入口文件路径（通常是 `src/index.ts`）
  - `styles`: 开发环境的样式文件路径数组（通常是 `src/style.scss`）

> **提示**：配置 `dev_loader` 可以避免开发服务器猜测入口文件，提供更准确的路径解析。如果不配置 `dev_loader`，开发服务器会尝试：
>
> 1. 从 `loader` 配置推断源文件路径（如 `dist/index.js` → `src/index.ts`）
> 2. 自动检测 `src/` 目录下符合命名规则的文件（如 `index.ts`、`main.ts`、`style.scss` 等）

### 插件文档

在插件目录里放一份 `README.md`，构建时会编译成 `v2/<id>/index.html`，注册表首页的插件卡片上会出现「文档」按钮。没有 `README.md` 的插件不受影响。

- 页面顶部固定显示取自 `package.json` 的名称、版本、描述、作者等资料，所以开头的一级标题会被去掉。
- 独立打开时，页面带有返回注册表首页和文档中心的页头，以及介绍 InPageEdit 的页脚；嵌在 iframe 里时都不显示。
- 代码块写明语言就会高亮，支持的语言见 `scripts/readme/render.ts`。
- 支持 GFM 的表格、任务列表、删除线和裸链接。**不支持 HTML 标签**，写了会原样显示成文字。
- 图片可以用相对路径，构建时一起复制；引用的图片不存在时构建失败。其他相对链接指向 GitHub 上的源文件。

`pnpm dev` 启动后，点首页的「文档」按钮，或直接打开 <http://localhost:1029/packages/插件id/> 预览，保存 `README.md` 后自动刷新。

### 插件顺序

插件市场按注册表中的顺序列出插件，顺序由 `package-order.txt` 决定。每行写一个插件 id（`packages/` 下的目录名），`*` 匹配任意字符：

- 按文件中的顺序排列，每行取它匹配到、且前面的行没有取走的插件；
- `%ANY_PACKAGE_ELSE%` 代表其他行都没匹配到的插件，不论写在哪一行（没写它时这些插件排在最后）；
- 同一行取到的多个插件按字母顺序排列。

某一行取不到任何插件，或 `%ANY_PACKAGE_ELSE%` 出现不止一次时，构建失败。

### 认证标记

插件市场中的「已认证」标记由 `verified.txt` 决定：每行写一个插件 id，注释以 `#` 开头。只有名单里的插件在注册表中带 `verified: true`；插件作者不能在 `package.json` 中自己声明。新插件合并时默认不在名单内，维护者确认后再加。

加入名单的标准：维护者审过代码，有人维护，没有已知问题。名单里的 id 找不到对应插件时构建失败。

### 注册表字段说明

生成的 `registry.v2.json` 格式由 InPageEdit 1.0 插件市场定义（`scripts/utils/MarketSchema.ts` 是它的副本），字段说明见 [registry v2 字段参考](https://www.ipe.wiki/development/migration-1.0#registry-v2-fields)。关键字段：

| 字段               | 说明                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------- |
| `manifest_version` | 固定为 2                                                                                                      |
| `base_url`         | 插件文件的基础路径，`./v2/`                                                                                   |
| `generated_at`     | 构建时间（ISO 8601），构建时自动写入                                                                          |
| `packages`         | 插件数组；每项的 `source` 为 `{ "type": "files", "loader": {...} }`，并带 `package_name`、`peer_dependencies`；有文档时带 `readme`（相对 `base_url`） |

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件。

## 🔗 相关链接

- [InPageEdit 主项目](https://github.com/inpageedit/inpageedit-next)
- [插件开发文档](https://www.ipe.wiki/)
