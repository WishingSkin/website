<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import type { SkinViewer } from 'skinview3d'

const stage = ref<HTMLDivElement>()
const canvas = ref<HTMLCanvasElement>()
const model = ref<'default' | 'slim'>('default')
const pose = ref<'idle' | 'walk' | 'run' | 'none'>('idle')
const outerLayer = ref(true)
const rotating = ref(true)
const status = ref<'loading' | 'ready' | 'fallback'>('loading')
const reducedMotion = ref(false)

let viewer: SkinViewer | undefined
let mounted = false
let inView = true
let resizeObserver: ResizeObserver | undefined
let intersectionObserver: IntersectionObserver | undefined
let motionQuery: MediaQueryList | undefined
let IdleAnim: typeof import('skinview3d').IdleAnimation | undefined
let WalkAnim: typeof import('skinview3d').WalkingAnimation | undefined
let RunAnim: typeof import('skinview3d').RunningAnimation | undefined

const skinUrl = computed(() =>
  withBase(model.value === 'slim' ? '/skins/alex.png' : '/skins/steve.png'),
)

function disposeViewer() {
  if (!viewer) return
  const current = viewer
  viewer = undefined
  try {
    current.controls.removeEventListener('change', draw)
    const resources = new Set<{ dispose(): void }>()
    current.scene.traverse((obj) => {
      const mesh = obj as typeof obj & {
        geometry?: { dispose(): void }
        material?: { dispose(): void } | { dispose(): void }[]
      }
      if (mesh.geometry) resources.add(mesh.geometry)
      if (mesh.material) {
        for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
          resources.add(m)
        }
      }
    })
    for (const r of resources) r.dispose()
    current.composer?.dispose()
    current.fxaaPass?.material?.dispose()
    current.dispose()
    current.renderer?.forceContextLoss()
  } catch {
    // Ignore cleanup errors on already lost contexts.
  }
}

function draw() {
  if (viewer && status.value === 'ready' && !document.hidden && inView) {
    viewer.render()
  }
}

function updateMotion() {
  if (!viewer) return
  const allowAnim = !reducedMotion.value && !document.hidden && inView
  viewer.autoRotate = rotating.value && allowAnim
  const activePose = allowAnim ? pose.value : 'none'
  if (activePose === 'idle' && IdleAnim) {
    if (!(viewer.animation instanceof IdleAnim)) viewer.animation = new IdleAnim()
  } else if (activePose === 'walk' && WalkAnim) {
    if (!(viewer.animation instanceof WalkAnim)) viewer.animation = new WalkAnim()
  } else if (activePose === 'run' && RunAnim) {
    if (!(viewer.animation instanceof RunAnim)) viewer.animation = new RunAnim()
  } else {
    viewer.animation = null
    viewer.playerObject.resetJoints()
  }
  viewer.renderPaused = !(viewer.autoRotate || activePose !== 'none')
  draw()
}

function resizeStage() {
  if (!viewer || !stage.value) return
  const width = Math.max(220, Math.floor(stage.value.clientWidth))
  const height = Math.max(220, Math.floor(stage.value.clientHeight))
  viewer.setSize(width, height)
  draw()
}

async function loadCurrentSkin() {
  if (!viewer) return
  try {
    const res = await fetch(skinUrl.value)
    if (!res.ok) throw new Error('skin load failed')
    const bitmap = await createImageBitmap(await res.blob())
    try {
      if (!viewer || !mounted) return
      viewer.loadSkin(bitmap, { model: model.value })
      viewer.playerObject.skin.setOuterLayerVisible(outerLayer.value)
      draw()
    } finally {
      bitmap.close()
    }
  } catch {
    status.value = 'fallback'
  }
}

async function init() {
  await nextTick()
  if (!mounted || !canvas.value || !stage.value) return
  try {
    const { SkinViewer, IdleAnimation, WalkingAnimation, RunningAnimation } = await import('skinview3d')
    IdleAnim = IdleAnimation
    WalkAnim = WalkingAnimation
    RunAnim = RunningAnimation
    if (!mounted || !canvas.value) return

    const current = new SkinViewer({
      canvas: canvas.value,
      pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      renderPaused: true,
      zoom: 0.78,
    })
    viewer = current
    current.controls.enablePan = false
    current.controls.enableDamping = false
    current.controls.minDistance = 28
    current.controls.maxDistance = 110
    current.controls.addEventListener('change', draw)
    current.autoRotateSpeed = 0.7

    resizeStage()
    await loadCurrentSkin()
    if (!mounted) return
    const dist = current.camera.position.length()
    current.camera.position.set(dist * 0.36, dist * 0.12, dist * 0.93).setLength(dist)
    current.controls.target.set(0, 0, 0)
    current.controls.update()
    status.value = 'ready'
    updateMotion()
  } catch {
    status.value = 'fallback'
  }
}

function onVisibility() {
  if (document.hidden) {
    if (viewer) viewer.renderPaused = true
  } else {
    updateMotion()
  }
}

function onMotionChange() {
  reducedMotion.value = motionQuery?.matches ?? false
  updateMotion()
}

watch(model, () => {
  void loadCurrentSkin()
})

watch(outerLayer, (val) => {
  if (viewer && status.value === 'ready') {
    viewer.playerObject.skin.setOuterLayerVisible(val)
    draw()
  }
})

watch([pose, rotating], updateMotion)

onMounted(() => {
  mounted = true
  if (typeof window !== 'undefined' && window.matchMedia) {
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotion.value = motionQuery.matches
    motionQuery.addEventListener('change', onMotionChange)
  }
  document.addEventListener('visibilitychange', onVisibility)
  if (typeof ResizeObserver !== 'undefined' && stage.value) {
    resizeObserver = new ResizeObserver(resizeStage)
    resizeObserver.observe(stage.value)
  }
  if (typeof IntersectionObserver !== 'undefined' && stage.value) {
    intersectionObserver = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true
      updateMotion()
    })
    intersectionObserver.observe(stage.value)
  }
  void init()
})

onBeforeUnmount(() => {
  mounted = false
  document.removeEventListener('visibilitychange', onVisibility)
  motionQuery?.removeEventListener('change', onMotionChange)
  resizeObserver?.disconnect()
  intersectionObserver?.disconnect()
  disposeViewer()
})
</script>

<template>
  <div class="ws-viewer-wrap">
    <div ref="stage" class="ws-viewer-stage ws-checker">
      <canvas v-if="status !== 'fallback'" ref="canvas" class="ws-viewer-canvas" aria-label="Minecraft 3D 角色皮肤预览" />
      <div v-if="status === 'loading'" class="ws-viewer-overlay">正在加载 3D 渲染预览</div>
      <div v-else-if="status === 'fallback'" class="ws-viewer-fallback">
        <img :src="skinUrl" alt="Minecraft 皮肤贴图" />
        <span>当前环境未启用 WebGL，已回退原图展示</span>
      </div>
    </div>

    <div class="ws-viewer-controls">
      <div class="ws-pill-group" role="group" aria-label="手臂模型">
        <button type="button" :class="{ active: model === 'default' }" @click="model = 'default'">Steve 标准</button>
        <button type="button" :class="{ active: model === 'slim' }" @click="model = 'slim'">Alex 纤细</button>
      </div>

      <div class="ws-pill-group" role="group" aria-label="动作预设">
        <button type="button" :class="{ active: pose === 'idle' }" @click="pose = 'idle'">待机</button>
        <button type="button" :class="{ active: pose === 'walk' }" @click="pose = 'walk'">行走</button>
        <button type="button" :class="{ active: pose === 'run' }" @click="pose = 'run'">奔跑</button>
        <button type="button" :class="{ active: pose === 'none' }" @click="pose = 'none'">静止</button>
      </div>

      <div class="ws-pill-group" role="group" aria-label="显示选项">
        <button type="button" :class="{ active: outerLayer }" @click="outerLayer = !outerLayer">外层饰品</button>
        <button type="button" :class="{ active: rotating }" @click="rotating = !rotating">旋转</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ws-viewer-wrap {
  display: grid;
  gap: 12px;
}

.ws-viewer-stage {
  position: relative;
  height: 272px;
  border-radius: var(--radius-control);
  border: 1px solid var(--border);
  overflow: hidden;
  display: grid;
  place-items: center;
}

.ws-viewer-canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}

.ws-viewer-canvas:active {
  cursor: grabbing;
}

.ws-viewer-overlay,
.ws-viewer-fallback {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  gap: 10px;
  font-size: 12px;
  color: var(--muted);
  text-align: center;
  padding: 16px;
}

.ws-viewer-fallback img {
  width: 96px;
  height: 96px;
  image-rendering: pixelated;
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
}

.ws-viewer-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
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
  transition: background-color 140ms ease, color 140ms ease;
}

.ws-pill-group button + button {
  border-left: 1px solid var(--border);
}

.ws-pill-group button.active {
  background: var(--accent);
  color: var(--button-text);
}
</style>
