<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { applyThemeAttributes, initThemeState } from './themeState'
import NavBiomeSwitch from './components/NavBiomeSwitch.vue'

const { Layout } = DefaultTheme
const { isDark } = useData()

onMounted(() => {
  initThemeState(isDark)
})

watch(isDark, (dark) => {
  applyThemeAttributes(dark)
})
</script>

<template>
  <Layout>
    <template #nav-bar-content-before>
      <NavBiomeSwitch />
    </template>
  </Layout>
</template>
