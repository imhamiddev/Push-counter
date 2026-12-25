import express, { type ErrorRequestHandler } from 'express'
import { api, connectionString, hosted } from '../api.ts'

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1)
const url = connectionString(process.env)
if (url) {
  app.use('/api', api(hosted(url)))
} else {
  app.use((_req, res) =>
    res.status(503).json({ error: 'Connect the Neon database in Vercel and redeploy.' }),
  )
}
const error: ErrorRequestHandler = (err, _req, res, _next) => {
  const invalid = err.status === 400 || err.status === 413
  if (!invalid) console.error('Database request failed', err.code ?? err.name)
  res
    .status(invalid ? 400 : 503)
    .json({ error: invalid ? 'Invalid request.' : 'Database unavailable. Please try again.' })
}
app.use(error)
export default app
