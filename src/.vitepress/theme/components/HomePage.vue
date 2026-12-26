<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import metaData from '../../data/meta.json'
import { BIOMES, activeBiome, getBiomeMeta, selectBiome } from '../themeState'
import InteractiveWorkbench from './InteractiveWorkbench.vue'

const { isDark } = useData()
const scrollProgress = ref(0)
const deployMode = ref<'compose' | 'binary'>('compose')
const deployOs = ref<'unix' | 'windows'>('unix')
const copiedCatalog = ref(false)
const copiedDeploy = ref(false)

const catalogUrl = 'https://wishingskin.github.io/plugins/catalog.json'
const releaseVersion = metaData.latestVersion.replace(/^v/, '')

const composeCommands = {
  unix: `cp .env.example .env
# 编辑 .env，设置 WS_PUBLIC_URL、WS_DATABASE_DSN 与数据库密码
docker compose --env-file .env -f deploy/compose.postgres.yaml up -d postgres
docker compose --env-file .env -f deploy/compose.postgres.yaml run --rm --no-deps app create-admin
docker compose --env-file .env -f deploy/compose.postgres.yaml up -d app`,
  windows: `Copy-Item .env.example .env
# 编辑 .env，设置 WS_PUBLIC_URL、WS_DATABASE_DSN 与数据库密码
docker compose --env-file .env -f deploy/compose.postgres.yaml up -d postgres
docker compose --env-file .env -f deploy/compose.postgres.yaml run --rm --no-deps app create-admin
docker compose --env-file .env -f deploy/compose.postgres.yaml up -d app`,
}

const binaryCommands = {
  unix: `# 从 GitHub Releases 下载对应平台压缩包并解压（macOS 将 linux 替换为 darwin）
tar -xzf wishingskin_${releaseVersion}_linux_amd64.tar.gz
# 注入 WS_DATABASE_DRIVER、WS_DATABASE_DSN 与 WS_PUBLIC_URL 环境变量后启动
./wishingskin create-admin
./wishingskin serve`,
  windows: `# 从 GitHub Releases 下载 Windows 压缩包并解压
Expand-Archive wishingskin_${releaseVersion}_windows_amd64.zip -DestinationPath .
# 设置 WS_DATABASE_DRIVER、WS_DATABASE_DSN 与 WS_PUBLIC_URL 环境变量后启动
.\\wishingskin.exe create-admin
.\\wishingskin.exe serve`,
}

const currentDeployCmd = computed(() =>
  deployMode.value === 'compose'
    ? composeCommands[deployOs.value]
    : binaryCommands[deployOs.value],
)

function setDeployMode(mode: 'compose' | 'binary') {
  deployMode.value = mode
  copiedDeploy.value = false
}

function setDeployOs(os: 'unix' | 'windows') {
  deployOs.value = os
  copiedDeploy.value = false
}

const currentBiome = computed(() => getBiomeMeta(activeBiome.value))
const effectiveDark = computed(() => Boolean(currentBiome.value.darkOnly || isDark.value))

const sceneStyle = computed(() => ({
  '--mc-scene-light': `url("${withBase(currentBiome.value.lightBg)}")`,
  '--mc-scene-dark': `url("${withBase(currentBiome.value.darkBg)}")`,
  '--scene-scroll': String(scrollProgress.value),
}))

const features = [
  {
    title: '角色管理、穿搭套装与 3D 预览',
    body: '多角色与稳定 UUID，支持 Mojang 正版皮肤导入、角色穿搭套装（Outfits）、多版本头颅 /give 指令、高清皮肤策略与 3D 动作预览导出。',
    link: '/docs/user-guide',
    action: '查看使用指南',
  },
  {
    title: 'Yggdrasil 外置登录与服务端辅助',
    body: '完整实现 authlib-injector 协议与角色名非邮箱登录，支持启动器一键拖拽与 Paper / Fabric / Velocity / BungeeCord 启动参数生成。',
    link: '/docs/integrations',
    action: '接入游戏客户端',
  },
  {
    title: '主题包、布局预设与多语言',
    body: '内置默认与 13 套群系风格主题，支持 .wstheme.zip 主题包、layoutPreset 布局预设、client.jar 原生材质提取与简/繁/英多语言切换。',
    link: '/docs/themes-and-assets',
    action: '了解主题系统',
  },
  {
    title: '账号安全、创作者主页与精选合集',
    body: '提供 Passkey、TOTP 两步验证、会话逐端撤销与安全告警，以及公开库精选合集、创作者主页、自定义邀请码/积分码与配额体系。',
    link: '/docs/feature-matrix',
    action: '查看功能矩阵',
  },
  {
    title: '9 大官方插件与群聊机器人桥接',
    body: 'Plugin Runtime v2 内置官方 Ed25519 验签，覆盖双引擎 AI 重绘、旗帜披风/鞘翅、群聊绑定与原子签到（支持 host.points.checkin 与卸载保留/清除配置）。',
    link: '/plugins/',
    action: '浏览官方插件',
  },
  {
    title: '运营趋势、批量运维与安全迁移',
    body: '支持 MySQL 8 与 PostgreSQL（Schema 32），提供运营趋势、批量运维、每日异地 S3 加密备份及 Blessing Skin 6.0.2 迁入工具。',
    link: '/docs/migration-runbook',
    action: '查看迁移手册',
  },
]

let raf = 0
let reducedMotion = false

function updateScroll() {
  if (reducedMotion || raf || typeof window === 'undefined') return
  raf = window.requestAnimationFrame(() => {
    raf = 0
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    scrollProgress.value = Math.min(1, Math.max(0, window.scrollY / maxScroll))
  })
}

async function copyText(text: string, target: 'catalog' | 'deploy') {
  try {
    await navigator.clipboard.writeText(text)
    if (target === 'catalog') {
      copiedCatalog.value = true
      setTimeout(() => { copiedCatalog.value = false }, 1800)
    } else {
      copiedDeploy.value = true
      setTimeout(() => { copiedDeploy.value = false }, 1800)
    }
  } catch {
    // Ignore clipboard write restrictions.
  }
}

onMounted(() => {
  reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!reducedMotion) {
    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll, { passive: true })
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', updateScroll)
    window.removeEventListener('resize', updateScroll)
    if (raf) window.cancelAnimationFrame(raf)
  }
})
</script>

<template>
  <div class="ws-home" :class="{ 'is-dark-scene': effectiveDark }" :style="sceneStyle">
    <div class="ws-scene-backdrop" aria-hidden="true">
      <div class="ws-scene-stage">
        <div class="ws-scene-layer scene-surface" />
        <div class="ws-scene-layer scene-underground" />
        <div class="ws-scene-veil" />
      </div>
    </div>

    <div class="ws-home-inner">
      <!-- 1. Hero & Interactive Workbench -->
      <section class="ws-hero">
        <div class="ws-hero-copy ws-glass">
          <div class="ws-brand-row">
            <img :src="withBase('/logo.svg')" alt="WishingSkin" width="44" height="44" />
            <span class="ws-version-pill">最新版本 {{ metaData.latestVersion }}</span>
          </div>
          <h1>开源自托管 Minecraft 皮肤站与外置登录平台</h1>
          <p class="ws-hero-desc">
            单个 Go 二进制集成 Vue 3 工作台（简/繁/英多语言）、Yggdrasil 认证、9 大官方插件与群聊机器人桥接、.wstheme.zip 主题包与双幕群系实景主题，同时支持 MySQL 8 与 PostgreSQL（Schema 32）部署。
          </p>
          <div class="ws-hero-actions">
            <a class="ws-primary-btn" :href="withBase('/docs/deployment')">快速部署</a>
            <a class="ws-secondary-btn" :href="withBase('/docs/')">阅读中文 Wiki</a>
            <a class="ws-secondary-btn" href="https://github.com/WishingSkin/WishingSkin" target="_blank" rel="noreferrer">GitHub 主仓库</a>
          </div>
        </div>

        <InteractiveWorkbench />
      </section>

      <!-- 2. Real Biome Dual-Act Gallery -->
      <section class="ws-section">
        <header class="ws-section-head">
          <h2>群系实景双幕主题展示</h2>
          <p>浅色对应地表生态，深色与页面下卷过渡至地下维度。点击任意卡片可实时切换全站视觉主题。</p>
        </header>

        <div class="ws-biome-grid">
          <button
            v-for="item in BIOMES"
            :key="item.id"
            type="button"
            class="ws-biome-card ws-glass"
            :class="{ active: activeBiome === item.id }"
            @click="selectBiome(item.id)"
          >
            <div class="ws-biome-thumb">
              <img :src="withBase(effectiveDark || item.darkOnly ? item.darkBg : item.lightBg)" :alt="item.label" loading="lazy" />
              <span class="ws-biome-tag" :style="{ borderColor: effectiveDark || item.darkOnly ? item.darkAccent : item.lightAccent }">
                {{ activeBiome === item.id ? '当前主题' : '点击切换' }}
              </span>
            </div>
            <div class="ws-biome-info">
              <strong>{{ item.label }}</strong>
              <span>{{ effectiveDark || item.darkOnly ? item.darkScene : item.lightScene }}</span>
            </div>
          </button>
        </div>
      </section>

      <!-- 3. Core Capabilities -->
      <section class="ws-section">
        <header class="ws-section-head">
          <h2>核心功能架构</h2>
          <p>从单兵自建私服到多管理员开源社区，开箱覆盖账号、外观、游戏连接与完整迁移流程。</p>
        </header>

        <div class="ws-feature-grid">
          <article v-for="feat in features" :key="feat.title" class="ws-feature-card ws-glass">
            <h3>{{ feat.title }}</h3>
            <p>{{ feat.body }}</p>
            <a :href="withBase(feat.link)">{{ feat.action }}</a>
          </article>
        </div>
      </section>

      <!-- 4. Official Plugin Ecosystem -->
      <section class="ws-section">
        <header class="ws-section-head ws-head-split">
          <div>
            <h2>官方插件生态与静态市场</h2>
            <p>宿主内置 Ed25519 官方验签公钥，后台填入市场源即可核验 SHA-256 与签名一键安装。</p>
          </div>
          <div class="ws-catalog-copy ws-glass">
            <code>{{ catalogUrl }}</code>
            <button type="button" class="ws-secondary-btn ws-compact-btn" @click="copyText(catalogUrl, 'catalog')">
              {{ copiedCatalog ? '已复制' : '复制市场源' }}
            </button>
          </div>
        </header>

        <div class="ws-plugin-grid">
          <a
            v-for="pkg in metaData.plugins"
            :key="pkg.id"
            class="ws-plugin-card ws-glass"
            :href="withBase(`/plugins/${pkg.slug}`)"
          >
            <div class="ws-plugin-head">
              <strong>{{ pkg.name }}</strong>
              <span class="ws-badge" :class="{ beta: pkg.prerelease }">v{{ pkg.version }}</span>
            </div>
            <p>{{ pkg.description }}</p>
            <span class="ws-plugin-id">{{ pkg.id }}</span>
          </a>
        </div>
      </section>

      <!-- 5. Quick Deploy & Links -->
      <section class="ws-section ws-deploy-box ws-glass">
        <div class="ws-deploy-copy">
          <h2>三分钟启动你的皮肤站</h2>
          <p>默认提供 PostgreSQL / MySQL 8 容器编排与 5 平台免依赖二进制构建，支持直接从 Blessing Skin 6.0.2 迁入。</p>
          <div class="ws-deploy-tabs">
            <button type="button" :class="{ active: deployMode === 'compose' }" @click="setDeployMode('compose')">Docker Compose</button>
            <button type="button" :class="{ active: deployMode === 'binary' }" @click="setDeployMode('binary')">预编译二进制</button>
          </div>
          <div class="ws-deploy-links">
            <a class="ws-primary-btn" href="https://github.com/WishingSkin/WishingSkin/releases" target="_blank" rel="noreferrer">下载 {{ metaData.latestVersion }}</a>
            <a class="ws-secondary-btn" :href="withBase('/changelog')">查看更新日志</a>
            <a class="ws-secondary-btn" href="https://github.com/WishingSkin/plugins" target="_blank" rel="noreferrer">官方插件仓库</a>
          </div>
        </div>

        <div class="ws-code-panel">
          <div class="ws-code-head">
            <div class="ws-code-os-tabs" role="group" aria-label="操作系统">
              <button type="button" :class="{ active: deployOs === 'unix' }" @click="setDeployOs('unix')">Linux / macOS</button>
              <button type="button" :class="{ active: deployOs === 'windows' }" @click="setDeployOs('windows')">Windows</button>
            </div>
            <div class="ws-code-head-actions">
              <span class="ws-code-label">{{ deployMode === 'compose' ? 'deploy/compose.postgres.yaml' : 'Release Archive' }}</span>
              <button type="button" class="ws-secondary-btn ws-compact-btn" @click="copyText(currentDeployCmd, 'deploy')">
                {{ copiedDeploy ? '已复制命令' : '复制命令' }}
              </button>
            </div>
          </div>
          <pre><code>{{ currentDeployCmd }}</code></pre>
        </div>
      </section>

      <!-- 6. Frosted Footer -->
      <footer class="ws-footer ws-glass">
        <div class="ws-footer-main">
          <strong>WishingSkin</strong>
          <span>托管于 <a href="https://github.com/WishingSkin" target="_blank" rel="noreferrer">GitHub WishingSkin 组织</a>，程序采用 <a href="https://github.com/WishingSkin/WishingSkin/blob/master/LICENSE" target="_blank" rel="noreferrer">KSAL-SA-1.0</a>，文档采用 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans" target="_blank" rel="noreferrer">CC BY-NC-SA 4.0</a>。</span>
        </div>
        <div class="ws-footer-links">
          <a :href="withBase('/docs/user-guide')">使用指南</a>
          <a :href="withBase('/docs/migration-runbook')">BS 迁移</a>
          <a href="https://github.com/WishingSkin/WishingSkin/discussions" target="_blank" rel="noreferrer">Discussions</a>
          <a href="https://github.com/WishingSkin/WishingSkin/security/advisories/new" target="_blank" rel="noreferrer">安全上报</a>
        </div>
        <p class="ws-footer-note">
          非 Mojang Studios 或 Microsoft 官方 Minecraft 产品，与 Mojang AB 无任何隶属或授权关系。
        </p>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.ws-home {
  position: relative;
  overflow: clip;
  min-height: 100vh;
}

.ws-scene-backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

.ws-scene-stage {
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100dvh;
  width: 100%;
  overflow: hidden;
}

.ws-scene-layer {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  will-change: opacity, transform;
}

.ws-scene-layer.scene-surface {
  background-image: var(--mc-scene-light);
  opacity: calc(1 - var(--scene-scroll, 0));
  transform: translateY(calc(var(--scene-scroll, 0) * -18px)) scale(1.03);
}

.ws-scene-layer.scene-underground {
  background-image: var(--mc-scene-dark);
  opacity: var(--scene-scroll, 0);
  transform: translateY(calc((1 - var(--scene-scroll, 0)) * 18px)) scale(1.03);
}

.ws-home.is-dark-scene .scene-surface {
  display: none;
}

.ws-home.is-dark-scene .scene-underground {
  opacity: 1;
  transform: translateY(calc(var(--scene-scroll, 0) * -14px)) scale(1.03);
}

.ws-scene-veil {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--bg) 32%, transparent) 0%,
    color-mix(in srgb, var(--bg) 48%, transparent) 55%,
    color-mix(in srgb, var(--bg) 72%, transparent) 100%
  );
}

.ws-home-inner {
  position: relative;
  z-index: 2;
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px 48px;
  display: grid;
  gap: 48px;
}

.ws-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 24px;
  align-items: stretch;
}

.ws-hero-copy {
  padding: 34px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 20px;
}

.ws-brand-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ws-version-pill {
  padding: 4px 10px;
  border-radius: var(--radius-control);
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 12px;
  font-weight: 600;
}

.ws-hero-copy h1 {
  margin: 0;
  font-size: clamp(28px, 3.6vw, 40px);
  line-height: 1.24;
  letter-spacing: -0.02em;
  font-weight: 700;
  color: var(--ink);
}

.ws-hero-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.85;
  color: var(--muted);
}

.ws-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
}

.ws-section {
  display: grid;
  gap: 18px;
}

.ws-section-head h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--ink);
  text-shadow: 0 1px 10px color-mix(in srgb, var(--bg) 88%, transparent);
}

.ws-section-head p {
  margin: 6px 0 0;
  font-size: 14px;
  color: var(--muted);
  text-shadow: 0 1px 8px color-mix(in srgb, var(--bg) 88%, transparent);
}

.ws-head-split {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
}

.ws-catalog-copy {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 8px 10px 8px 14px;
}

.ws-catalog-copy code {
  font-size: 12px;
  color: var(--ink);
  word-break: break-all;
}

.ws-compact-btn {
  min-height: 32px;
  padding: 0 12px;
  font-size: 12px;
}

.ws-biome-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.ws-biome-card {
  padding: 10px;
  text-align: left;
  cursor: pointer;
  display: grid;
  gap: 10px;
  transition: border-color 150ms ease, transform 150ms ease;
}

.ws-biome-card:hover {
  border-color: var(--accent);
}

.ws-biome-card.active {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 28%, transparent);
}

.ws-biome-thumb {
  position: relative;
  aspect-ratio: 16 / 9;
  border-radius: var(--radius-control);
  overflow: hidden;
  border: 1px solid var(--border);
}

.ws-biome-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.ws-biome-tag {
  position: absolute;
  right: 8px;
  bottom: 8px;
  padding: 2px 7px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--panel) 86%, transparent);
  color: var(--ink);
  border: 1px solid var(--border);
  font-size: 12px;
  font-weight: 600;
}

.ws-biome-info {
  display: grid;
  gap: 3px;
  padding: 0 2px 2px;
}

.ws-biome-info strong {
  font-size: 14px;
  color: var(--ink);
}

.ws-biome-info span {
  font-size: 12px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ws-feature-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.ws-feature-card {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ws-feature-card h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  color: var(--ink);
}

.ws-feature-card p {
  margin: 0;
  font-size: 14px;
  line-height: 1.75;
  color: var(--muted);
  flex: 1;
}

.ws-feature-card a {
  align-self: flex-start;
  font-size: 13px;
  font-weight: 600;
  color: var(--accent);
  text-decoration: none;
}

.ws-feature-card a:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.ws-plugin-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.ws-plugin-card {
  padding: 18px 20px;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: border-color 150ms ease;
}

.ws-plugin-card:hover {
  border-color: var(--accent);
}

.ws-plugin-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ws-plugin-head strong {
  font-size: 15px;
  color: var(--ink);
}

.ws-badge {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  background: var(--accent-soft);
  color: var(--accent);
  flex-shrink: 0;
}

.ws-badge.beta {
  background: color-mix(in srgb, #ad4d00 14%, var(--panel));
  color: #ad4d00;
}

:root[data-theme="dark"] .ws-badge.beta {
  color: #ffbb79;
}

.ws-plugin-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--muted);
  flex: 1;
}

.ws-plugin-id {
  font-size: 12px;
  color: var(--muted);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.ws-deploy-box {
  padding: 28px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: 24px;
  align-items: center;
}

.ws-deploy-copy {
  display: grid;
  gap: 14px;
}

.ws-deploy-copy h2 {
  margin: 0;
  font-size: 20px;
  color: var(--ink);
}

.ws-deploy-copy p {
  margin: 0;
  font-size: 14px;
  line-height: 1.8;
  color: var(--muted);
}

.ws-deploy-tabs {
  display: inline-flex;
  justify-self: start;
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
  background: var(--subtle);
  overflow: hidden;
}

.ws-deploy-tabs button {
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  background: transparent;
  border: 0;
  cursor: pointer;
}

.ws-deploy-tabs button + button {
  border-left: 1px solid var(--border);
}

.ws-deploy-tabs button.active {
  background: var(--accent);
  color: var(--button-text);
}

.ws-deploy-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.ws-code-panel {
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
  background: var(--panel);
  overflow: hidden;
  min-width: 0;
}

.ws-code-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--border);
  background: var(--subtle);
  font-size: 12px;
  color: var(--muted);
}

.ws-code-os-tabs {
  display: inline-flex;
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
  background: var(--panel);
  overflow: hidden;
}

.ws-code-os-tabs button {
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  background: transparent;
  border: 0;
  cursor: pointer;
}

.ws-code-os-tabs button + button {
  border-left: 1px solid var(--border);
}

.ws-code-os-tabs button.active {
  background: var(--accent);
  color: var(--button-text);
}

.ws-code-head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ws-code-panel pre {
  margin: 0;
  padding: 14px;
  overflow-x: auto;
  font-size: 12px;
  line-height: 1.7;
  color: var(--ink);
}

.ws-footer {
  padding: 20px 24px;
  display: grid;
  gap: 10px;
  font-size: 13px;
  color: var(--muted);
}

.ws-footer-main {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 14px;
}

.ws-footer-main strong {
  color: var(--ink);
  font-size: 15px;
}

.ws-footer a {
  color: var(--accent);
  text-decoration: none;
}

.ws-footer a:hover {
  text-decoration: underline;
}

.ws-footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.ws-footer-note {
  margin: 0;
  font-size: 12px;
  color: var(--muted);
}

@media (max-width: 960px) {
  .ws-hero,
  .ws-deploy-box {
    grid-template-columns: 1fr;
  }
  .ws-biome-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .ws-feature-grid,
  .ws-plugin-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .ws-home-inner {
    padding: 24px 16px 36px;
    gap: 32px;
  }
  .ws-hero-copy,
  .ws-deploy-box {
    padding: 22px 18px;
  }
  .ws-feature-grid,
  .ws-plugin-grid {
    grid-template-columns: 1fr;
  }
  .ws-code-label {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ws-scene-layer.scene-surface,
  .ws-scene-layer.scene-underground {
    transform: none;
  }
}
</style>
