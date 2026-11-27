# WishingSkin 官方插件生态

WishingSkin 通过 Plugin Runtime v2（`protocol: 2`）提供官方与社区动态扩展能力。自 `v0.3.0` 起，宿主已内置官方 Ed25519 公钥，后台点击「填入官方市场源」即可完成 SHA-256 与官方签名核验后一键安装升级。

## 官方市场源地址

```text
https://wishingskin.github.io/plugins/catalog.json
```

> 备用 Raw 地址：`https://raw.githubusercontent.com/WishingSkin/plugins/main/catalog/catalog.json`

## 官方插件列表

| 插件 | 标识 | 当前版本 | 简介 | 手册 |
| --- | --- | --- | --- | --- |
| 合规校验与内容审核 | `wishingskin.moderation` | `0.1.0` | 敏感词、RE2 正则、空白/纯色图拦截与外部审核接口 | [查看文档](/plugins/moderation) |
| 皮肤装扮叠层 | `wishingskin.skin-overlays` | `0.1.0` | 在保留原皮肤的前提下叠加透明装饰层并一键穿戴 | [查看文档](/plugins/skin-overlays) |
| 在线皮肤编辑器 | `wishingskin.skin-editor` | `0.1.0` | 带 UV 分区标注、对称绘制与实时预览的 64×64 像素工作台 | [查看文档](/plugins/skin-editor) |
| 皮肤格式与调色工具 | `wishingskin.skin-tools` | `0.1.0` | 64×32 升级、Steve/Alex 手臂转换、HSL 调色与杂点清理 | [查看文档](/plugins/skin-tools) |
| 角色渲染与玩家名片 | `wishingskin.render-card` | `0.1.0` | 公开头像、全身立绘与可嵌入论坛/README 的 SVG 玩家名片 | [查看文档](/plugins/render-card) |
| 社群与游戏服务器联动 | `wishingskin.server-sync` | `0.1.0` | Discord / KOOK / Webhook 事件推送与游戏服务端鉴权查询 | [查看文档](/plugins/server-sync) |
| AI 皮肤工坊（测试版） | `wishingskin.ai-skin` | `0.1.0-beta.1` | 纯文本 D2-Strict 精绘、图像 B2-v2 正交投影与外接算力节点 | [查看文档](/plugins/ai-skin) |

如需开发自定义插件或接入 Host API，请查看 [社区插件 SDK 文档](/docs/community-plugin-sdk) 与 [WishingSkin/plugins 仓库](https://github.com/WishingSkin/plugins)。
