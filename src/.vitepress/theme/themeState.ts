import { ref } from 'vue'

export interface BiomeMeta {
  readonly id: 'plains' | 'cherry' | 'snowy' | 'jungle' | 'desert' | 'nether' | 'end' | 'deep_dark'
  readonly label: string
  readonly lightScene: string
  readonly darkScene: string
  readonly lightAccent: string
  readonly darkAccent: string
  readonly darkOnly?: boolean
  readonly lightBg: string
  readonly darkBg: string
}

export const BIOMES: readonly BiomeMeta[] = [
  {
    id: 'plains',
    label: '平原 / 矿井',
    lightScene: '草原、草方块、橡木',
    darkScene: '废弃矿井、深板岩、矿石',
    lightAccent: '#3d6e22',
    darkAccent: '#56c2d6',
    lightBg: '/backgrounds/plains-light.webp',
    darkBg: '/backgrounds/plains-dark.webp',
  },
  {
    id: 'cherry',
    label: '樱花 / 紫晶',
    lightScene: '樱花树林、花瓣飘落',
    darkScene: '紫水晶洞、方解石、晶簇',
    lightAccent: '#a8325c',
    darkAccent: '#c692f7',
    lightBg: '/backgrounds/cherry-light.webp',
    darkBg: '/backgrounds/cherry-dark.webp',
  },
  {
    id: 'snowy',
    label: '雪原 / 冰洞',
    lightScene: '冰封山峰、冰刺、云杉',
    darkScene: '冰洞、发光冰晶、方解石',
    lightAccent: '#1f628c',
    darkAccent: '#6ad2f5',
    lightBg: '/backgrounds/snowy-light.webp',
    darkBg: '/backgrounds/snowy-dark.webp',
  },
  {
    id: 'jungle',
    label: '丛林 / 繁茂',
    lightScene: '热带雨林、丛林木、竹子',
    darkScene: '繁茂洞穴、苔藓、孢子花',
    lightAccent: '#256d1b',
    darkAccent: '#8cc63f',
    lightBg: '/backgrounds/jungle-light.webp',
    darkBg: '/backgrounds/jungle-dark.webp',
  },
  {
    id: 'desert',
    label: '沙漠 / 神殿',
    lightScene: '沙漠、砂岩、红沙',
    darkScene: '沙漠神殿密室、彩陶考古',
    lightAccent: '#945218',
    darkAccent: '#ec954d',
    lightBg: '/backgrounds/desert-light.webp',
    darkBg: '/backgrounds/desert-dark.webp',
  },
  {
    id: 'nether',
    label: '下界双林',
    lightScene: '绯红森林、菌光体',
    darkScene: '诡异森林、黑石玄武岩',
    lightAccent: '#9e2a3b',
    darkAccent: '#3ec4cb',
    lightBg: '/backgrounds/nether-light.webp',
    darkBg: '/backgrounds/nether-dark.webp',
  },
  {
    id: 'end',
    label: '末地 / 虚空',
    lightScene: '末地城、紫珀与末地石砖',
    darkScene: '虚空外岛、黑曜石',
    lightAccent: '#6c4687',
    darkAccent: '#b896f0',
    lightBg: '/backgrounds/end-light.webp',
    darkBg: '/backgrounds/end-dark.webp',
  },
  {
    id: 'deep_dark',
    label: '深暗之域',
    lightScene: '远古城市（锁定深色）',
    darkScene: '远古城市、幽匿传感、强化深板岩',
    lightAccent: '#2cc5d4',
    darkAccent: '#2cc5d4',
    darkOnly: true,
    lightBg: '/backgrounds/deep_dark-dark.webp',
    darkBg: '/backgrounds/deep_dark-dark.webp',
  },
]

const STORAGE_KEY = 'ws-site-biome'

export const activeBiome = ref<BiomeMeta['id']>('plains')
export const surfaceOpacity = ref(72)
export const surfaceBlur = ref(18)

let isDarkBinding: { value: boolean } | undefined

export function getBiomeMeta(id: BiomeMeta['id']): BiomeMeta {
  return BIOMES.find((b) => b.id === id) || BIOMES[0]
}

export function applyThemeAttributes(dark: boolean) {
  if (typeof document === 'undefined') return
  const meta = getBiomeMeta(activeBiome.value)
  const effectiveDark = Boolean(meta.darkOnly || dark)
  const root = document.documentElement
  root.setAttribute('data-theme-pack', meta.id)
  root.setAttribute('data-mc-biome', '1')
  root.setAttribute('data-theme', effectiveDark ? 'dark' : 'light')
  if (effectiveDark) {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
  root.style.setProperty('--surface-opacity', `${surfaceOpacity.value}%`)
  root.style.setProperty('--surface-blur', `${surfaceBlur.value}px`)
}

export function selectBiome(id: BiomeMeta['id']) {
  activeBiome.value = id
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, id)
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  }
  const meta = getBiomeMeta(id)
  if (meta.darkOnly && isDarkBinding && !isDarkBinding.value) {
    isDarkBinding.value = true
  }
  applyThemeAttributes(isDarkBinding?.value ?? false)
}

export function initThemeState(isDark: { value: boolean }) {
  isDarkBinding = isDark
  if (typeof localStorage !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as BiomeMeta['id'] | null
      if (saved && BIOMES.some((b) => b.id === saved)) {
        activeBiome.value = saved
      }
    } catch {
      // Ignore storage read failure.
    }
  }
  const meta = getBiomeMeta(activeBiome.value)
  if (meta.darkOnly && !isDark.value) {
    isDark.value = true
  }
  applyThemeAttributes(isDark.value)
}
