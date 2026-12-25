import { readdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
for (const ext of ['js', 'wasm']) {
  const name = 'vision_wasm_internal.' + ext
  copyFileSync('node_modules/@mediapipe/tasks-vision/wasm/' + name, 'dist/vision/' + name)
}
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name !== 'sw.js')
  .map((e) => (e.parentPath + '/' + e.name).replaceAll('\\', '/').slice(4))
  .sort()
const code = readFileSync('scripts/worker.js', 'utf8')
const vision = files.filter((p) => p.startsWith('/vision/') || p.startsWith('/assets/vision_bundle-'))
const shell = files.filter((p) => !vision.includes(p) && !p.startsWith('/licenses/'))
function fingerprint(paths, seed = '') {
  const hash = createHash('sha256').update(seed)
  for (const file of paths) hash.update(file).update(readFileSync('dist' + file))
  return hash.digest('hex').slice(0, 14)
}
const cameraVersion = 'pc-vision-' + fingerprint(vision)
const version = 'pc-' + fingerprint(shell, code + cameraVersion)
writeFileSync(
  'dist/sw.js',
  `const version="${version}", files=${JSON.stringify(shell)};\n` +
    `const cameraVersion="${cameraVersion}", vision=${JSON.stringify(vision)};\n` +
    code,
)
