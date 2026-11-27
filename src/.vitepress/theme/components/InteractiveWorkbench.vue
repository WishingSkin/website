<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import metaData from '../../data/meta.json'
import {
  BIOMES,
  activeBiome,
  applyThemeAttributes,
  getBiomeMeta,
  selectBiome,
  surfaceBlur,
  surfaceOpacity,
} from '../themeState'
import SkinViewerDemo from './SkinViewerDemo.vue'

const { isDark } = useData()
const activeTab = ref<'viewer' | 'theme' | 'plugins'>('viewer')
const copiedYgg = ref(false)
const yggUrl = 'https://skin.example.com/api/yggdrasil'
const dragUri = `authlib-injector:yggdrasil-server:${encodeURIComponent(yggUrl)}`

const currentBiome = computed(() => getBiomeMeta(activeBiome.value))

async function copyYgg() {
  try {
    await navigator.clipboard.writeText(yggUrl)
    copiedYgg.value = true
    setTimeout(() => {
      copiedYgg.value = false
    }, 1800)
  } catch {
    copiedYgg.value = false
  }
}

function toggleDarkMode(nextDark: boolean) {
  if (currentBiome.value.darkOnly && !nextDark) return
  isDark.value = nextDark
  applyThemeAttributes(nextDark)
}

function updateSurface() {
  applyThemeAttributes(isDark.value)
}
</script>

<template>
  <div class="ws-workbench ws-glass">
    <div class="ws-workbench-bar">
      <div class="ws-workbench-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div class="ws-workbench-tabs" role="tablist" aria-label="交互演示工作台">
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'viewer'"
          :class="{ active: activeTab === 'viewer' }"
          @click="activeTab = 'viewer'"
        >
          3D 外观与外置登录
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'theme'"
          :class="{ active: activeTab === 'theme' }"
          @click="activeTab = 'theme'"
        >
          群系主题与毛玻璃
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'plugins'"
          :class="{ active: activeTab === 'plugins' }"
          @click="activeTab = 'plugins'"
        >
          官方插件市场 ({{ metaData.pluginCount }})
        </button>
      </div>
    </div>

    <div class="ws-workbench-body">
      <div v-show="activeTab === 'viewer'" class="ws-tab-panel">
        <SkinViewerDemo />
        <div class="ws-ygg-card">
          <div class="ws-ygg-meta">
            <strong>authlib-injector 外置登录端点</strong>
            <code>{{ yggUrl }}</code>
          </div>
          <div class="ws-ygg-actions">
            <a class="ws-ygg-drag" :href="dragUri" title="真实站点中可直接拖入 PCL2 / HMCL 启动器">拖拽启动器接入</a>
            <button type="button" class="ws-secondary-btn ws-compact-btn" @click="copyYgg">
              {{ copiedYgg ? '已复制地址' : '复制接口' }}
            </button>
          </div>
        </div>
      </div>

      <div v-show="activeTab === 'theme'" class="ws-tab-panel ws-theme-panel">
        <div class="ws-mode-row">
          <div>
            <strong>当前主题：{{ currentBiome.label }}</strong>
            <p class="ws-mode-desc">
              {{ isDark || currentBiome.darkOnly ? currentBiome.darkScene : currentBiome.lightScene }}
            </p>
          </div>
          <div class="ws-pill-group">
            <button
              type="button"
              :disabled="currentBiome.darkOnly"
              :class="{ active: !isDark && !currentBiome.darkOnly }"
              @click="toggleDarkMode(false)"
            >
              地上浅色
            </button>
            <button
              type="button"
              :class="{ active: isDark || currentBiome.darkOnly }"
              @click="toggleDarkMode(true)"
            >
              地下深色
            </button>
          </div>
        </div>

        <div class="ws-biome-chips">
          <button
            v-for="item in BIOMES"
            :key="item.id"
            type="button"
            class="ws-biome-chip"
            :class="{ selected: activeBiome === item.id }"
            @click="selectBiome(item.id)"
          >
            <span class="ws-biome-swatch">
              <i :style="{ background: item.lightAccent }" />
              <i :style="{ background: item.darkAccent }" />
            </span>
            <span>{{ item.label }}</span>
          </button>
        </div>

        <div class="ws-sliders">
          <label class="ws-slider-field">
            <span>面板透明度 <b>{{ surfaceOpacity }}%</b></span>
            <input v-model.number="surfaceOpacity" type="range" min="45" max="96" step="1" @input="updateSurface" />
          </label>
          <label class="ws-slider-field">
            <span>毛玻璃模糊 <b>{{ surfaceBlur }}px</b></span>
            <input v-model.number="surfaceBlur" type="range" min="4" max="32" step="1" @input="updateSurface" />
          </label>
        </div>
      </div>

      <div v-show="activeTab === 'plugins'" class="ws-tab-panel ws-plugins-panel">
        <div class="ws-market-head">
          <span>市场源状态：<b>Ed25519 官方公钥已内置校验</b></span>
          <a :href="withBase('/plugins/')">查看插件中心</a>
        </div>
        <div class="ws-market-list">
          <a
            v-for="pkg in metaData.plugins"
            :key="pkg.id"
            class="ws-market-item"
            :href="withBase(`/plugins/${pkg.slug}`)"
          >
            <div class="ws-market-title">
              <strong>{{ pkg.name }}</strong>
              <code>v{{ pkg.version }}</code>
            </div>
            <span class="ws-badge" :class="{ beta: pkg.prerelease }">
              {{ pkg.prerelease ? '测试版' : '官方签名' }}
            </span>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ws-workbench {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ws-workbench-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  background: color-mix(in srgb, var(--subtle) 78%, transparent);
}

.ws-workbench-dots {
  display: inline-flex;
  gap: 6px;
  flex-shrink: 0;
}

.ws-workbench-dots i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--border);
}

.ws-workbench-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ws-workbench-tabs button {
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 600;
  border-radius: var(--radius-control);
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}

.ws-workbench-tabs button:hover {
  color: var(--ink);
}

.ws-workbench-tabs button.active {
  background: var(--panel);
  color: var(--accent);
  border-color: var(--border);
}

.ws-workbench-body {
  padding: 16px;
}

.ws-tab-panel {
  display: grid;
  gap: 14px;
}

.ws-ygg-card {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
  background: var(--subtle);
}

.ws-ygg-meta {
  display: grid;
  gap: 3px;
  min-width: 0;
}

.ws-ygg-meta strong {
  font-size: 12px;
  color: var(--ink);
}

.ws-ygg-meta code {
  font-size: 12px;
  color: var(--muted);
  word-break: break-all;
}

.ws-ygg-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ws-ygg-drag {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 11px;
  border-radius: var(--radius-control);
  border: 1px dashed var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
  cursor: grab;
}

.ws-compact-btn {
  min-height: 32px;
  padding: 0 11px;
  font-size: 12px;
}

.ws-mode-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ws-mode-row strong {
  font-size: 14px;
}

.ws-mode-desc {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--muted);
}

.ws-pill-group {
  display: inline-flex;
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
  background: var(--subtle);
  overflow: hidden;
}

.ws-pill-group button {
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  background: transparent;
  border: 0;
  cursor: pointer;
}

.ws-pill-group button + button {
  border-left: 1px solid var(--border);
}

.ws-pill-group button.active {
  background: var(--accent);
  color: var(--button-text);
}

.ws-pill-group button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.ws-biome-chips {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.ws-biome-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: var(--radius-control);
  border: 1px solid var(--border);
  background: var(--panel);
  color: var(--ink);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}

.ws-biome-chip.selected {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.ws-biome-swatch {
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: 18px;
  height: 14px;
  border-radius: 3px;
  overflow: hidden;
  border: 1px solid var(--border);
  flex-shrink: 0;
}

.ws-sliders {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 12px;
  border-radius: var(--radius-control);
  border: 1px solid var(--border);
  background: var(--subtle);
}

.ws-slider-field {
  display: grid;
  gap: 6px;
  font-size: 12px;
  color: var(--muted);
}

.ws-slider-field span {
  display: flex;
  justify-content: space-between;
}

.ws-slider-field b {
  color: var(--ink);
}

.ws-slider-field input {
  accent-color: var(--accent);
  width: 100%;
}

.ws-market-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--muted);
}

.ws-market-head b {
  color: var(--accent);
}

.ws-market-head a {
  color: var(--accent);
  font-weight: 600;
  text-decoration: none;
}

.ws-market-list {
  display: grid;
  gap: 7px;
  max-height: 300px;
  overflow-y: auto;
}

.ws-market-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 11px;
  border-radius: var(--radius-control);
  border: 1px solid var(--border);
  background: var(--panel);
  color: var(--ink);
  text-decoration: none;
  transition: border-color 140ms ease;
}

.ws-market-item:hover {
  border-color: var(--accent);
}

.ws-market-title {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.ws-market-title strong {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ws-market-title code {
  font-size: 12px;
  color: var(--muted);
}

.ws-badge {
  flex-shrink: 0;
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  background: var(--accent-soft);
  color: var(--accent);
}

.ws-badge.beta {
  background: color-mix(in srgb, #ad4d00 14%, var(--panel));
  color: #ad4d00;
}

:root[data-theme="dark"] .ws-badge.beta {
  color: #ffbb79;
}

@media (max-width: 560px) {
  .ws-sliders {
    grid-template-columns: 1fr;
  }
}
</style>
