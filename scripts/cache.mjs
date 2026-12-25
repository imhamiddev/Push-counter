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
const hash = createHash('sha256').update(code)
for (const file of files) hash.update(file).update(readFileSync('dist' + file))
writeFileSync(
  'dist/sw.js',
  'const version="pc-' +
    hash.digest('hex').slice(0, 14) +
    '", files=' +
    JSON.stringify(files) +
    ';\n' +
    code,
)
