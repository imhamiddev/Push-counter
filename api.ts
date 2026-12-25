import express, { type Request, type Response } from 'express'
import { neon } from '@neondatabase/serverless'
import { randomBytes, randomUUID, scrypt, timingSafeEqual, createHash } from 'node:crypto'
import { day, type Profile } from './src/types.ts'

function profile(body: Record<string, unknown>): Profile | null {
  const clean = (x: unknown) => (typeof x === 'string' ? x.trim().replace(/\s+/g, ' ') : '')
  const [name, gym, sport] = [body.name, body.gym, body.sport].map(clean)
  const { age, weight, listed } = body
  if (
    [name, gym, sport].some((v) => !v || v.length > 60) ||
    typeof age !== 'number' ||
    !Number.isInteger(age) ||
    age < 1 ||
    age > 120 ||
    typeof weight !== 'number' ||
    !(weight >= 1 && weight <= 600) ||
    typeof listed !== 'boolean'
  )
    return null
  return { name, gym, sport, age, weight, listed }
}

const derive = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (err, key) =>
      err ? reject(err) : resolve(key),
    )
  })
const digest = (value: string) => createHash('sha256').update(value).digest('hex')
const token = (req: Request) =>
  digest(req.headers.cookie?.match(/(?:^|;\s*)pc=([a-f0-9]{64})\b/)?.[1] ?? '')
const fail = (res: Response, code: number, error: string) => res.status(code).json({ error })

type Param = string | number | boolean
type Row = Record<string, unknown>
export type Query = (sql: string, args?: Param[]) => Promise<Row[]>
export const schema = [
  'CREATE TABLE IF NOT EXISTS pc_users (id uuid PRIMARY KEY,email text UNIQUE NOT NULL,salt text NOT NULL,hash text NOT NULL,name text NOT NULL,age integer NOT NULL,gym text NOT NULL,sport text NOT NULL,weight double precision NOT NULL,listed boolean NOT NULL)',
  'CREATE TABLE IF NOT EXISTS pc_sessions (key text PRIMARY KEY,uid uuid REFERENCES pc_users(id) ON DELETE CASCADE,expires bigint NOT NULL)',
  'CREATE TABLE IF NOT EXISTS pc_workouts (uid uuid REFERENCES pc_users(id) ON DELETE CASCADE,id uuid NOT NULL,reps integer NOT NULL CHECK (reps>0),seconds integer NOT NULL,at bigint NOT NULL,PRIMARY KEY(uid,id))',
  'CREATE INDEX IF NOT EXISTS pc_workouts_date ON pc_workouts(at)',
  'CREATE TABLE IF NOT EXISTS pc_attempts (key text PRIMARY KEY,n integer NOT NULL,expires bigint NOT NULL)',
]
export function connectionString(env: NodeJS.ProcessEnv) {
  for (const name of [
    'DATABASE_URL',
    'POSTGRES_URL',
    'NEON_DATABASE_URL',
    'DATABASE_URL_UNPOOLED',
    'POSTGRES_URL_NON_POOLING',
  ]) {
    if (env[name]) return env[name]
  }
  // Marketplace integrations can use a project-specific prefix.
  const matches = Object.keys(env).filter(
    (k) => k.endsWith('_DATABASE_URL') && /^postgres(ql)?:/.test(env[k] ?? ''),
  )
  return matches.length === 1 ? env[matches[0]] : undefined
}
export function hosted(url: string): Query {
  const sql = neon(url)
  let ready: Promise<unknown> | undefined
  return async (statement, args = []) => {
    // Existing installations can serve the first request without waiting on DDL.
    try {
      return await sql.query(statement, args)
    } catch (error) {
      // Only a missing relation can trigger setup and a single retry.
      if ((error as { code?: string }).code !== '42P01') throw error
    }
    ready ??= sql
      .transaction([
        sql.query('SELECT pg_advisory_xact_lock(51821036)'),
        ...schema.map((s) => sql.query(s)),
      ])
      .catch((error) => {
        ready = undefined
        throw error
      })
    await ready
    return sql.query(statement, args)
  }
}

export function api(query: Query) {
  const router = express.Router()
  async function limited(ip: string, email: string) {
    const now = Date.now()
    const rows = await query(
      `INSERT INTO pc_attempts AS a (key,n,expires)
      VALUES ($1,1,$3),($2,1,$3)
      ON CONFLICT(key) DO UPDATE SET
        n=CASE WHEN a.expires<=$4 THEN 1 ELSE a.n+1 END,
        expires=CASE WHEN a.expires<=$4 THEN $3 ELSE a.expires END
      RETURNING key,n`,
      [digest('ip:' + ip), digest('email:' + email), now + 600000, now],
    )
    return rows.some((r) => Number(r.n) > (r.key === digest('ip:' + ip) ? 60 : 12))
  }
  router.use(
    (req, res, next) => {
      res.set('Cache-Control', 'no-store')
      if (
        req.method !== 'GET' &&
        (!req.is('application/json') || req.get('Sec-Fetch-Site') === 'cross-site')
      )
        return fail(res, 403, 'Use the app to make this change.')
      next()
    },
    express.json({ limit: '10kb' }),
  )
  // Resolve the session, profile and ordered sets in a single database round trip.
  const accountColumns = `SELECT u.id,u.email,u.name,u.gym,u.sport,u.age,u.weight,u.listed,
    COALESCE((SELECT json_agg(json_build_object('id',w.id,'reps',w.reps,'seconds',w.seconds,'at',w.at)
      ORDER BY w.at DESC) FROM pc_workouts w WHERE w.uid=u.id), '[]'::json) AS workouts
    FROM pc_users u`
  function accountData({ workouts, ...user }: Row) {
    return { user, workouts }
  }
  async function account(uid: string) {
    const [row] = await query(accountColumns + ' WHERE u.id=$1', [uid])
    return accountData(row)
  }
  router.get('/health', async (_req, res) => {
    await query('SELECT 1 FROM pc_users LIMIT 0')
    res.json({ ready: true })
  })
  router.post('/auth', async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = req.body?.password
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      typeof password !== 'string' ||
      password.length < 8 ||
      password.length > 128
    )
      return fail(res, 400, 'Enter a valid email and a password of 8 to 128 characters.')
    if (await limited(req.ip ?? 'unknown', email))
      return fail(res, 429, 'Too many attempts. Try again in ten minutes.')
    const [row] = await query('SELECT id,salt,hash FROM pc_users WHERE email=$1', [email])
    let uid: string
    if (row) {
      if (req.body.profile) return fail(res, 409, 'This email already has an account. Go back and sign in.')
      if (!timingSafeEqual(await derive(password, String(row.salt)), Buffer.from(String(row.hash), 'hex')))
        return fail(res, 401, 'That password doesn’t match this email. Please try again.')
      uid = String(row.id)
    } else {
      if (!req.body.profile) return res.json({ needsProfile: true })
      const p = profile(req.body.profile)
      if (!p) return fail(res, 400, 'Complete all five profile fields with valid values.')
      const salt = randomBytes(16).toString('hex')
      const hash = await derive(password, salt)
      uid = randomUUID()
      const created = await query(
        'INSERT INTO pc_users (id,email,salt,hash,name,age,gym,sport,weight,listed) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT(email) DO NOTHING RETURNING id',
        [uid, email, salt, hash.toString('hex'), p.name, p.age, p.gym, p.sport, p.weight, p.listed],
      )
      if (!created.length) return fail(res, 409, 'This email is already in use. Go back to sign in.')
    }
    const key = randomBytes(32).toString('hex')
    await query(
      `WITH expired AS (DELETE FROM pc_sessions WHERE expires<=$4 OR key=$5),
      cleanup AS (DELETE FROM pc_attempts WHERE expires<=$4)
      INSERT INTO pc_sessions VALUES ($1,$2,$3)`,
      [digest(key), uid, Date.now() + 30 * day, Date.now(), token(req)],
    )
    res.cookie('pc', key, {
      httpOnly: true,
      sameSite: 'lax',
      secure: req.secure || !!process.env.VERCEL || process.env.SECURE_COOKIES === '1',
      maxAge: 30 * day,
      path: '/',
    })
    res.json(await account(uid))
  })
  router.post('/logout', async (req, res) => {
    await query('DELETE FROM pc_sessions WHERE key=$1', [token(req)])
    res.clearCookie('pc', { path: '/' }).json({ ok: true })
  })
  router.get('/account', async (req, res) => {
    if (!req.headers.cookie?.includes('pc=')) return fail(res, 401, 'Sign in to continue.')
    const [row] = await query(
      accountColumns + ' JOIN pc_sessions s ON s.uid=u.id WHERE s.key=$1 AND s.expires>$2',
      [token(req), Date.now()],
    )
    if (!row) return fail(res, 401, 'Sign in to continue.')
    res.json(accountData(row))
  })
  router.use(async (req, res, next) => {
    if (!req.headers.cookie?.includes('pc=')) return fail(res, 401, 'Sign in to continue.')
    const [row] = await query('SELECT uid FROM pc_sessions WHERE key=$1 AND expires>$2', [
      token(req),
      Date.now(),
    ])
    if (!row) return fail(res, 401, 'Sign in to continue.')
    res.locals.uid = row.uid
    next()
  })
  router.delete('/account', async (req, res) => {
    const uid = res.locals.uid
    const { password, owner } = req.body ?? {}
    if (owner !== uid || typeof password !== 'string' || password.length < 8 || password.length > 128)
      return fail(res, 400, 'Confirm the account and enter your password.')
    const [row] = await query('SELECT email,salt,hash FROM pc_users WHERE id=$1', [uid])
    if (!row) return fail(res, 401, 'Sign in to continue.')
    if (await limited(req.ip ?? 'unknown', String(row.email)))
      return fail(res, 429, 'Too many attempts. Try again in ten minutes.')
    if (!timingSafeEqual(await derive(password, String(row.salt)), Buffer.from(String(row.hash), 'hex')))
      return fail(res, 403, 'Incorrect password. Your account is unchanged.')
    await query('DELETE FROM pc_users WHERE id=$1', [uid])
    res.clearCookie('pc', { path: '/' }).json({ ok: true })
  })
  router.put('/profile', async (req, res) => {
    const p = profile(req.body ?? {})
    if (!p) return fail(res, 400, 'Check your name, age, gym, sport and weight.')
    await query('UPDATE pc_users SET name=$1,age=$2,gym=$3,sport=$4,weight=$5,listed=$6 WHERE id=$7', [
      p.name,
      p.age,
      p.gym,
      p.sport,
      p.weight,
      p.listed,
      res.locals.uid,
    ])
    res.json(await account(res.locals.uid))
  })
  router.post('/workouts', async (req, res) => {
    const { id, reps, seconds, at, owner } = req.body ?? {}
    if (owner !== res.locals.uid) return fail(res, 403, 'Sign in to the account that recorded this set.')
    if (
      typeof id !== 'string' ||
      !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id) ||
      !Number.isSafeInteger(reps) ||
      reps < 1 ||
      !Number.isSafeInteger(seconds) ||
      seconds < 1 ||
      seconds > 86400 ||
      reps > seconds * 3 ||
      !Number.isSafeInteger(at) ||
      at < 1 ||
      at > Date.now() + 5 * 60_000
    )
      return fail(res, 400, 'Check your device clock and workout values.')
    await query(
      'INSERT INTO pc_workouts(uid,id,reps,seconds,at) VALUES($1,$2,$3,$4,$5) ON CONFLICT(uid,id) DO NOTHING',
      [owner, id, reps, seconds, at],
    )
    res.json({ ok: true })
  })
  router.get('/leaders', async (req, res) => {
    const uid = res.locals.uid
    const since = req.query.period === 'all' ? 0 : Date.now() - day * 7
    const rows = await query(
      `WITH totals AS (
      SELECT u.id,u.name,u.gym,sum(w.reps) AS reps FROM pc_users u JOIN pc_workouts w ON u.id=w.uid
      WHERE u.listed AND w.at>=$1 AND (NOT $2::boolean OR lower(u.gym)=(SELECT lower(gym) FROM pc_users WHERE id=$3))
      GROUP BY u.id
    ), leaders AS (
      SELECT name,gym,reps,id=$3 AS me,rank() OVER (ORDER BY reps DESC) AS rank FROM totals
    ) SELECT * FROM leaders WHERE rank<=100 OR me ORDER BY rank,name`,
      [since, req.query.scope === 'gym', uid],
    )
    res.json(rows.map((r) => ({ ...r, rank: Number(r.rank), reps: Number(r.reps) })))
  })
  router.use((_, res) => fail(res, 404, 'Unknown API request.'))
  return router
}
