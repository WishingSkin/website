# WishingSkin 官方网站与文档中心

[WishingSkin](https://github.com/WishingSkin/WishingSkin) 官方项目主页与中文 Wiki 站点，基于 [VitePress](https://vitepress.dev/) 构建并部署于 GitHub Pages（目标域名 `https://wishingskin.kyanet.work`）。

## 设计与同步机制

- **单一文档数据源**：本仓库**不复制保存**主仓库手册与插件说明正文。构建时通过 `scripts/sync-content.mjs` 自动同步：
  - 主仓库 `WishingSkin/docs/*.md`（公开手册 16 篇）、`CHANGELOG.md`、Logo、群系壁纸与内置默认皮肤；
  - 插件仓库 `WishingSkin/plugins` 的 `catalog/catalog.json` 与全部 8 篇子插件 `README.md`。
- **双前缀路径兼容**：通过环境变量 `SITE_BASE` 控制构建基础路径（默认 `/`，在未绑定自定义域名的 GitHub Pages 项目路径下由流水线自动注入 `/website/`）。
- **插件市场域名隔离**：站点部署于独立项目仓库 `WishingSkin/website`，不会影响 `https://wishingskin.github.io/plugins/catalog.json` 的独立访问与 HTTPS 行为。

## 本地开发与构建

需要 Node.js `24.19.0+` 与 pnpm `11.24.0`，并确保同级目录存在 `../WishingSkin` 与 `../WishingSkin-plugins`（或通过 `WS_CORE_DIR`、`WS_PLUGINS_DIR` 指定路径）：

```bash
pnpm install
pnpm run dev
```

执行生产构建并本地预览：

```bash
pnpm run build
pnpm run preview
```

如仅测试同步脚本：

```bash
pnpm run sync
```

## 自定义域名接入 (`wishingskin.kyanet.work`)

1. 在域名 DNS 服务商中添加 `CNAME` 记录：`wishingskin.kyanet.work` 指向 `wishingskin.github.io`。
2. 在 GitHub 仓库 `Settings -> Pages` 中填入 Custom domain `wishingskin.kyanet.work`，启用 `Enforce HTTPS`，随后手动触发一次 `Deploy Website` 工作流即可将站内基础路径切换为 `/`。

## 授权协议

本仓库文档与站点内容默认采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans) 协议（署名 - 非商业性使用 - 相同方式共享；详见 [`LICENSE`](./LICENSE) 与 [`NOTICE`](./NOTICE)），如需商用请联系 **service@kyanet.work**。同步的官方品牌 Logo 与群系壁纸仍保留所有权利（见主仓 [`ASSET-POLICY.md`](https://github.com/WishingSkin/WishingSkin/blob/master/ASSET-POLICY.md)）。
