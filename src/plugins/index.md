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
| 合规校验与内容审核 | `wishingskin.moderation` | `0.1.1` | 敏感词、RE2 正则、空白/纯色图拦截与外部审核接口 | [查看文档](/plugins/moderation) |
| 皮肤装扮叠层 | `wishingskin.skin-overlays` | `0.1.0` | 在保留原皮肤的前提下叠加透明装饰层并一键穿戴 | [查看文档](/plugins/skin-overlays) |
| 在线皮肤编辑器 | `wishingskin.skin-editor` | `0.2.1` | 带 UV 分区标注、64×32 披风画布、双引擎 AI 局部重绘、聚类提色与 3D 动作预览的工作台 | [查看文档](/plugins/skin-editor) |
| 皮肤格式与调色工具 | `wishingskin.skin-tools` | `0.1.0` | 64×32 升级、Steve/Alex 手臂转换、HSL 调色与杂点清理 | [查看文档](/plugins/skin-tools) |
| 角色渲染与玩家名片 | `wishingskin.render-card` | `0.2.0` | 公开头像、全身立绘、SVG 玩家名片与透明背景高清角色海报导出 | [查看文档](/plugins/render-card) |
| 社群与游戏服务器联动 | `wishingskin.server-sync` | `0.1.1` | Discord / KOOK / Webhook 事件推送与游戏服务端鉴权查询 | [查看文档](/plugins/server-sync) |
| 披风与鞘翅工坊 | `wishingskin.cape-studio` | `0.2.0` | 支持原版 16 色与 Wiki 1.21+ 42 种旗帜图案、渐变抖动、像素徽章与原版鞘翅 UV 披风制作 | [查看文档](/plugins/cape-studio) |
| AI 皮肤工坊（测试版） | `wishingskin.ai-skin` | `0.1.0-beta.4` | 多协议 LLM/图像与 BYOK 模型拉取、模型快捷预设与月度预算、皮肤及披风/鞘翅生成、多草案择一投影 | [查看文档](/plugins/ai-skin) |
| 群聊机器人桥接 | `wishingskin.bot-bridge` | `0.1.0` | 群聊绑定码校验、原子每日签到、积分/资料查询、角色渲染图直发与事件推送 | [查看文档](/plugins/bot-bridge) |

> 配套独立机器人插件：[`astrbot_plugin_wishing_skin`](https://github.com/WishingSkin/astrbot_plugin_wishing_skin)（`v0.1.1`，Apache-2.0），面向 AstrBot v4（QQ / OneBot v11、Discord、KOOK）对接 `wishingskin.bot-bridge`，部署与用法见 [群聊机器人桥接手册](/plugins/bot-bridge)。

如需开发自定义插件或接入 Host API，请查看 [社区插件 SDK 文档](/docs/community-plugin-sdk) 与 [WishingSkin/plugins 仓库](https://github.com/WishingSkin/plugins)。
