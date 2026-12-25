import express, { type ErrorRequestHandler } from 'express'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { api, connectionString, hosted, type Query } from './api.ts'
import { local } from './local.ts'

const dev = process.argv.includes('--dev')
const port = Number(process.env.PORT || 3000)
const dir = resolve(process.env.DATA_DIR || 'data')
mkdirSync(dir, { recursive: true })
const url = connectionString(process.env)
const db: Query = url ? hosted(url) : (await local(resolve(dir, 'postgres'))).query
const app = express()
app.disable('x-powered-by')
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1)
app.use((_, res, next) => {
  res.set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()')
  res.set('X-Content-Type-Options', 'nosniff')
  res.set('Referrer-Policy', 'no-referrer')
  if (dev) res.set('Content-Security-Policy', "connect-src 'self' ws://localhost:* ws://127.0.0.1:*")
  if (!dev)
    res.set(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
    )
  next()
})
app.use('/api', api(db))
app.use('/vision', express.static('node_modules/@mediapipe/tasks-vision/wasm'))
if (dev) {
  const { createServer } = await import('vite')
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' })
  app.use(vite.middlewares)
} else {
  app.use(express.static('dist'))
  app.get('/{*path}', (req, res) =>
    req.accepts('html') && !req.path.includes('.')
      ? res.sendFile(resolve('dist/index.html'))
      : res.sendStatus(404),
  )
}
const handleError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err.status === 400 || err.status === 413)
    return res.status(err.status).json({ error: 'Invalid request.' })
  console.error(err.message)
  res.status(500).json({ error: 'Could not complete the request. Please try again.' })
}
app.use(handleError)
app.listen(port, process.env.HOST || '127.0.0.1', () =>
  console.log('Push Counter • http://localhost:' + port),
)
