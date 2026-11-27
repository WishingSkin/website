import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const srcDir = path.join(root, 'src')

const coreDir = path.resolve(process.env.WS_CORE_DIR || path.join(root, '..', 'WishingSkin'))
const pluginsDir = path.resolve(process.env.WS_PLUGINS_DIR || path.join(root, '..', 'WishingSkin-plugins'))

for (const [label, dir] of [
  ['WS_CORE_DIR', coreDir],
  ['WS_PLUGINS_DIR', pluginsDir],
]) {
  if (!fs.existsSync(dir)) {
    throw new Error(`Missing source directory for ${label}: ${dir}`)
  }
}

const CANONICAL_DOCS = [
  'user-guide.md',
  'configuration.md',
  'interface-customization.md',
  'themes-and-assets.md',
  'feature-matrix.md',
  'deployment.md',
  'upgrade-runbook.md',
  'backup-restore.md',
  'integrations.md',
  'oauth-provider.md',
  'community-plugin-sdk.md',
  'migration-runbook.md',
  'bs-source-contract.md',
  'architecture.md',
  'development-guide.md',
  'adr/0001-texture-records-and-files.md',
]

const PLUGIN_DIRS = [
  'moderation',
  'skin-overlays',
  'skin-editor',
  'skin-tools',
  'render-card',
  'server-sync',
  'ai-skin',
]

const ALLOWED_HTML_TAGS = new Set([
  'a', 'img', 'br', 'hr', 'p', 'div', 'span', 'details', 'summary',
  'sup', 'sub', 'code', 'pre', 'kbd', 'table', 'thead', 'tbody', 'tr', 'td', 'th',
  'ul', 'ol', 'li', 'blockquote', 'strong', 'em',
])

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function escapeProseLine(line) {
  const parts = line.split(/(`[^`]*`)/g)
  for (let i = 0; i < parts.length; i += 2) {
    parts[i] = parts[i]
      .replace(/\{\{/g, '&#123;&#123;')
      .replace(/\}\}/g, '&#125;&#125;')
      .replace(/<\/?([A-Za-z][A-Za-z0-9_-]*)(\s[^>]*)?>/g, (match, tag) => {
        if (match.startsWith('<http://') || match.startsWith('<https://')) return match
        if (ALLOWED_HTML_TAGS.has(tag.toLowerCase())) return match
        return match.replace(/</g, '&lt;').replace(/>/g, '&gt;')
      })
  }
  return parts.join('')
}

function transformMarkdown(raw, { rewriteNotices = false, stripFirstComment = false } = {}) {
  let content = raw.replace(/\r\n/g, '\n')
  if (rewriteNotices) {
    content = content.replace(
      /\.\.\/THIRD_PARTY_NOTICES\.md/g,
      'https://github.com/WishingSkin/WishingSkin/blob/master/THIRD_PARTY_NOTICES.md',
    )
  }
  if (stripFirstComment) {
    content = content.trimStart()
  }
  const lines = content.split('\n')
  let fenceChar = ''
  let fenceLen = 0
  const out = []
  for (const line of lines) {
    const trimmed = line.trimStart()
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/)
    if (fenceMatch) {
      const ch = fenceMatch[1][0]
      const len = fenceMatch[1].length
      if (!fenceChar) {
        fenceChar = ch
        fenceLen = len
      } else if (ch === fenceChar && len >= fenceLen && trimmed.slice(len).trim() === '') {
        fenceChar = ''
        fenceLen = 0
      }
      out.push(line)
      continue
    }
    if (fenceChar) {
      out.push(line)
      continue
    }
    out.push(escapeProseLine(line))
  }
  return out.join('\n')
}

function copyFile(src, dst) {
  ensureDir(path.dirname(dst))
  fs.copyFileSync(src, dst)
}

for (const rel of CANONICAL_DOCS) {
  const srcFile = path.join(coreDir, 'docs', rel)
  if (!fs.existsSync(srcFile)) {
    throw new Error(`Expected canonical doc not found: ${srcFile}`)
  }
  const raw = fs.readFileSync(srcFile, 'utf8')
  const dstFile = path.join(srcDir, 'docs', rel)
  ensureDir(path.dirname(dstFile))
  fs.writeFileSync(dstFile, transformMarkdown(raw, { rewriteNotices: true }), 'utf8')
}

const changelogRaw = fs.readFileSync(path.join(coreDir, 'CHANGELOG.md'), 'utf8')
fs.writeFileSync(
  path.join(srcDir, 'changelog.md'),
  transformMarkdown(changelogRaw),
  'utf8',
)

const verMatch = changelogRaw.match(/^##\s+\[(\d+\.\d+\.\d+(?:-[^\]]+)?)\](?:\s*-\s*(\d{4}-\d{2}-\d{2}))?/m)
const meta = {
  latestVersion: verMatch ? `v${verMatch[1]}` : 'v0.3.0',
  releaseDate: verMatch?.[2] || '2026-11-27',
}

copyFile(path.join(coreDir, 'docs', 'assets', 'logo.svg'), path.join(srcDir, 'public', 'logo.svg'))
copyFile(path.join(coreDir, 'internal', 'defaultassets', 'steve.png'), path.join(srcDir, 'public', 'skins', 'steve.png'))
copyFile(path.join(coreDir, 'internal', 'defaultassets', 'alex.png'), path.join(srcDir, 'public', 'skins', 'alex.png'))

const bgDir = path.join(coreDir, 'web', 'public', 'backgrounds')
const dstBgDir = path.join(srcDir, 'public', 'backgrounds')
ensureDir(dstBgDir)
let bgCount = 0
for (const entry of fs.readdirSync(bgDir)) {
  if (entry.endsWith('.webp')) {
    copyFile(path.join(bgDir, entry), path.join(dstBgDir, entry))
    bgCount++
  }
}

const catalogPath = path.join(pluginsDir, 'catalog', 'catalog.json')
const catalogRaw = fs.readFileSync(catalogPath, 'utf8')
const catalogJson = JSON.parse(catalogRaw)
const dataDir = path.join(srcDir, '.vitepress', 'data')
ensureDir(dataDir)
fs.writeFileSync(path.join(dataDir, 'catalog.json'), `${JSON.stringify(catalogJson, null, 2)}\n`, 'utf8')

const enrichedPlugins = PLUGIN_DIRS.map((slug) => {
  const readmePath = path.join(pluginsDir, 'plugins', slug, 'README.md')
  const manifestPath = path.join(pluginsDir, 'plugins', slug, 'manifest.json')
  if (!fs.existsSync(readmePath) || !fs.existsSync(manifestPath)) {
    throw new Error(`Missing README or manifest for plugin ${slug}`)
  }
  const readmeRaw = fs.readFileSync(readmePath, 'utf8')
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).manifest
  const pkg = (catalogJson.packages || []).find((p) => p.id === manifest.id)
  const dstPluginDoc = path.join(srcDir, 'plugins', `${slug}.md`)
  ensureDir(path.dirname(dstPluginDoc))
  fs.writeFileSync(dstPluginDoc, transformMarkdown(readmeRaw), 'utf8')
  return {
    slug,
    id: manifest.id,
    name: manifest.name,
    version: manifest.version,
    description: manifest.description,
    prerelease: manifest.version.includes('-'),
    sha256: pkg?.sha256 || '',
    url: pkg?.url || '',
  }
})

fs.writeFileSync(
  path.join(dataDir, 'meta.json'),
  `${JSON.stringify({ ...meta, pluginCount: enrichedPlugins.length, plugins: enrichedPlugins }, null, 2)}\n`,
  'utf8',
)

console.log(
  `Synced ${CANONICAL_DOCS.length} docs, ${bgCount} biome wallpapers, 2 default skins, ${enrichedPlugins.length} plugins (${meta.latestVersion}).`,
)
