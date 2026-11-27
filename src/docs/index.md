# WishingSkin 文档导览

欢迎来到 WishingSkin 官方中文 Wiki。本站点直接同步 [WishingSkin](https://github.com/WishingSkin/WishingSkin) 仓库 `docs/` 目录内的规范手册，覆盖玩家使用、站长部署、主题定制、插件接入与历史站点迁移。

## 上手与配置

- [使用指南（玩家与站长）](/docs/user-guide)：角色创建、皮肤/披风上传规范、启动器与服务端接入、日常后台管理。
- [配置与 CLI 参考](/docs/configuration)：全部环境变量、默认值与 9 个命令行子命令说明。
- [界面与首页设置](/docs/interface-customization)：品牌文案覆写、多区块首页配置、面板效果与高级颜色调整。
- [主题包、材质与字体指南](/docs/themes-and-assets)：14 套主题、实景壁纸、`client.jar` 材质提取与开源像素字体。
- [功能与限制](/docs/feature-matrix)：完整功能清单与明确不支持的设计边界。

## 部署与运维

- [生产自部署手册](/docs/deployment)：反向代理、HTTPS/TLS、Docker Compose 与单二进制上线流程。
- [升级、回退与恢复手册](/docs/upgrade-runbook)：升级前核对、平滑升级、异常回退与隔离校验方案。
- [备份与恢复](/docs/backup-restore)：备份覆盖范围、每日定时备份、离线 CLI 导出与空目标恢复。
- [游戏、账号与存储接入](/docs/integrations)：Yggdrasil、多 OIDC 登录、AuthMe/HTTP 连接器、S3 存储与 CDN。

## 迁移与开发

- [Blessing Skin 迁移手册](/docs/migration-runbook)：从固定版本 BS 6.0.2 导出、预检到空目标导入的完整指南。
- [BS 来源契约](/docs/bs-source-contract)：源库冻结字段映射与迁移校验规则。
- [本站 OAuth2 / OIDC 授权服务](/docs/oauth-provider)：把 WishingSkin 作为第三方网站与工具的身份提供商。
- [社区插件 SDK](/docs/community-plugin-sdk)：Go 源码插件、Plugin Runtime v2 动态包、iframe 通信桥与 Webhook 契约。
- [架构与数据模型](/docs/architecture)：前后端分层、数据库 Schema 与核心服务约束。
- [开发指南](/docs/development-guide)：开发环境搭建、双库集成测试与界面视觉规范。
- [ADR 0001：材质与文件分离](/docs/adr/0001-texture-records-and-files)：基于内容 Hash 去重的存储架构决策。
