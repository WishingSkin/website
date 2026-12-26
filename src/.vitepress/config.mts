import { defineConfig } from 'vitepress'

const rawBase = (process.env.SITE_BASE || '/').trim()
const base = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}/`

export default defineConfig({
  lang: 'zh-CN',
  title: 'WishingSkin',
  description: '可自部署的开源 Minecraft 皮肤站与外置登录平台',
  base,
  cleanUrls: true,
  lastUpdated: true,

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }],
    ['meta', { name: 'theme-color', content: '#3d6e22' }],
    ['script', {}, `(() => { try { var b = localStorage.getItem('ws-site-biome') || 'plains'; var valid = ['plains','cherry','snowy','jungle','desert','nether','end','deep_dark']; if (valid.indexOf(b) === -1) b = 'plains'; var d = document.documentElement; d.setAttribute('data-theme-pack', b); d.setAttribute('data-mc-biome', '1'); var ap = localStorage.getItem('vitepress-theme-appearance'); var isD = b === 'deep_dark' || ap === 'dark' || ((!ap || ap === 'auto') && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); if (isD) d.setAttribute('data-theme', 'dark'); } catch (e) {} })();`],
  ],

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'WishingSkin',

    nav: [
      { text: '首页', link: '/' },
      { text: '文档 Wiki', link: '/docs/', activeMatch: '^/docs/' },
      { text: '官方插件', link: '/plugins/', activeMatch: '^/plugins/' },
      { text: '更新日志', link: '/changelog' },
      {
        text: 'GitHub',
        items: [
          { text: 'WishingSkin 主仓库', link: 'https://github.com/WishingSkin/WishingSkin' },
          { text: '官方插件仓库', link: 'https://github.com/WishingSkin/plugins' },
          { text: 'Releases 下载', link: 'https://github.com/WishingSkin/WishingSkin/releases' },
          { text: 'Discussions 讨论区', link: 'https://github.com/WishingSkin/WishingSkin/discussions' },
        ],
      },
    ],

    sidebar: {
      '/docs/': [
        {
          text: '上手与配置',
          items: [
            { text: '文档导览', link: '/docs/' },
            { text: '使用指南（玩家与站长）', link: '/docs/user-guide' },
            { text: '配置与 CLI 参考', link: '/docs/configuration' },
            { text: '界面与首页设置', link: '/docs/interface-customization' },
            { text: '主题包、材质与字体指南', link: '/docs/themes-and-assets' },
            { text: '功能与限制', link: '/docs/feature-matrix' },
          ],
        },
        {
          text: '部署与运维',
          items: [
            { text: '生产自部署手册', link: '/docs/deployment' },
            { text: '升级、回退与恢复手册', link: '/docs/upgrade-runbook' },
            { text: '备份与恢复', link: '/docs/backup-restore' },
            { text: '游戏、账号与存储接入', link: '/docs/integrations' },
          ],
        },
        {
          text: '迁移与开发',
          items: [
            { text: 'Blessing Skin 迁移手册', link: '/docs/migration-runbook' },
            { text: 'BS 来源契约', link: '/docs/bs-source-contract' },
            { text: '本站 OAuth2 / OIDC 授权服务', link: '/docs/oauth-provider' },
            { text: '社区插件 SDK', link: '/docs/community-plugin-sdk' },
            { text: '架构与数据模型', link: '/docs/architecture' },
            { text: '开发指南', link: '/docs/development-guide' },
          ],
        },
      ],
      '/plugins/': [
        {
          text: '插件生态',
          items: [
            { text: '官方插件总览', link: '/plugins/' },
            { text: '宿主社区插件 SDK', link: '/docs/community-plugin-sdk' },
          ],
        },
        {
          text: '官方插件手册',
          items: [
            { text: '合规校验与内容审核', link: '/plugins/moderation' },
            { text: '皮肤装扮叠层', link: '/plugins/skin-overlays' },
            { text: '在线皮肤编辑器', link: '/plugins/skin-editor' },
            { text: '皮肤格式与调色工具', link: '/plugins/skin-tools' },
            { text: '角色渲染与玩家名片', link: '/plugins/render-card' },
            { text: '社群与游戏服务器联动', link: '/plugins/server-sync' },
            { text: '披风与鞘翅工坊', link: '/plugins/cape-studio' },
            { text: 'AI 皮肤工坊（测试版）', link: '/plugins/ai-skin' },
            { text: '群聊机器人桥接', link: '/plugins/bot-bridge' },
          ],
        },
      ],
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档与插件',
            buttonAriaLabel: '搜索文档与插件',
          },
          modal: {
            noResultsText: '未找到相关结果',
            resetButtonTitle: '清空搜索条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },

    editLink: {
      pattern: (pageData) => {
        const p = pageData.relativePath
        if (p === 'docs/index.md') {
          return 'https://github.com/WishingSkin/website/edit/main/src/docs/index.md'
        }
        if (p.startsWith('docs/')) {
          return `https://github.com/WishingSkin/WishingSkin/edit/master/${p}`
        }
        if (p === 'changelog.md') {
          return 'https://github.com/WishingSkin/WishingSkin/edit/master/CHANGELOG.md'
        }
        if (p.startsWith('plugins/') && p !== 'plugins/index.md') {
          const slug = p.slice('plugins/'.length, -'.md'.length)
          return `https://github.com/WishingSkin/plugins/edit/main/plugins/${slug}/README.md`
        }
        return `https://github.com/WishingSkin/website/edit/main/src/${p}`
      },
      text: '在 GitHub 上编辑此页',
    },

    outline: {
      level: [2, 3],
      label: '页面目录',
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },
    darkModeSwitchLabel: '外观模式',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '目录导航',
    returnToTopLabel: '回到顶部',
    lastUpdated: {
      text: '最近更新',
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/WishingSkin' },
    ],
  },
})
