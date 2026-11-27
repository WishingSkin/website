<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { BIOMES, activeBiome, getBiomeMeta, selectBiome } from '../themeState'

const { isDark } = useData()
const open = ref(false)
const rootEl = ref<HTMLElement>()

function toggle() {
  open.value = !open.value
}

function choose(id: (typeof BIOMES)[number]['id']) {
  selectBiome(id)
  open.value = false
}

function onDocClick(event: MouseEvent) {
  if (!open.value || !rootEl.value) return
  if (!rootEl.value.contains(event.target as Node)) {
    open.value = false
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    open.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="rootEl" class="nav-biome-wrap">
    <button
      type="button"
      class="nav-biome-trigger"
      :aria-expanded="open"
      aria-haspopup="listbox"
      title="切换 WishingSkin 群系主题"
      @click="toggle"
    >
      <span
        class="nav-biome-dot"
        :style="{ background: isDark || getBiomeMeta(activeBiome).darkOnly ? getBiomeMeta(activeBiome).darkAccent : getBiomeMeta(activeBiome).lightAccent }"
        aria-hidden="true"
      />
      <span class="nav-biome-text">{{ getBiomeMeta(activeBiome).label }}</span>
    </button>

    <div v-if="open" class="nav-biome-menu" role="listbox" aria-label="选择群系主题">
      <button
        v-for="item in BIOMES"
        :key="item.id"
        type="button"
        role="option"
        :aria-selected="activeBiome === item.id"
        class="nav-biome-option"
        :class="{ active: activeBiome === item.id }"
        @click="choose(item.id)"
      >
        <span class="nav-biome-pair" aria-hidden="true">
          <i :style="{ background: item.lightAccent }" />
          <i :style="{ background: item.darkAccent }" />
        </span>
        <span class="nav-biome-meta">
          <strong>{{ item.label }}</strong>
          <small>{{ isDark || item.darkOnly ? item.darkScene : item.lightScene }}</small>
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.nav-biome-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  margin-right: 10px;
}

.nav-biome-trigger {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 30px;
  padding: 0 10px;
  border-radius: var(--radius-control);
  border: 1px solid var(--border);
  background: var(--panel);
  color: var(--ink);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 150ms ease, color 150ms ease;
}

.nav-biome-trigger:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.nav-biome-dot {
  width: 9px;
  height: 9px;
  border-radius: 3px;
  flex-shrink: 0;
}

.nav-biome-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 60;
  width: 248px;
  padding: 6px;
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  background: var(--panel);
  box-shadow: var(--shadow-overlay);
  display: grid;
  gap: 3px;
}

.nav-biome-option {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 7px 9px;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--ink);
  text-align: left;
  cursor: pointer;
}

.nav-biome-option:hover {
  background: var(--subtle);
}

.nav-biome-option.active {
  background: var(--accent-soft);
  border-color: var(--accent);
}

.nav-biome-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: 20px;
  height: 16px;
  border-radius: 3px;
  overflow: hidden;
  border: 1px solid var(--border);
  flex-shrink: 0;
}

.nav-biome-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.nav-biome-meta strong {
  font-size: 12px;
  line-height: 1.3;
  font-weight: 600;
}

.nav-biome-meta small {
  font-size: 12px;
  line-height: 1.3;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 760px) {
  .nav-biome-text {
    display: none;
  }
  .nav-biome-trigger {
    padding: 0 8px;
  }
  .nav-biome-menu {
    right: -40px;
  }
}
</style>
