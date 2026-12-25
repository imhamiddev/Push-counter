import test from 'node:test'
import assert from 'node:assert/strict'
import { local } from '../local.ts'
import express from 'express'
import request from 'supertest'
import { api } from '../api.ts'
import { randomUUID } from 'node:crypto'
import { day } from '../src/types.ts'

test('auth, required profile, idempotent workout, filters, privacy, session revocation', async () => {
  const db = await local()
  const app = express().use('/api', api(db.query))
  const a = request.agent(app),
    b = request.agent(app)
  const credentials = { email: 'Person@example.com', password: 'examplepass' }
  const profile = { age: 31, weight: 73.5, sport: 'CrossFit', gym: 'Cross gym', name: 'Alex', listed: true }
  await a.get('/api/health').expect(200, { ready: true })
  await a.get('/api/account').expect(401)
  await a.post('/api/auth').send(credentials).expect(200, { needsProfile: true })
  for (const field of ['name', 'weight', 'age', 'sport', 'gym'])
    await a
      .post('/api/auth')
      .send({ ...credentials, profile: { ...profile, [field]: '' } })
      .expect(400)
  const {
    body: { user },
  } = await a
    .post('/api/auth')
    .send({ ...credentials, profile })
    .expect(200)
  assert.equal(user.email, 'person@example.com')
  assert.equal(user.hash, undefined)
  await b
    .post('/api/auth')
    .send({ ...credentials, password: 'wrong-pass' })
    .expect(401)
  const workout = { id: randomUUID(), owner: user.id, reps: 18, seconds: 32, at: Date.now() }
  await a
    .post('/api/workouts')
    .send({ ...workout, reps: 0 })
    .expect(400)
  for (let i = 0; i < 2; i++) await a.post('/api/workouts').send(workout).expect(200)
  await a
    .post('/api/workouts')
    .send({ ...workout, id: randomUUID(), at: Date.now() - day * 9 })
    .expect(200)
  assert.equal((await a.get('/api/account')).body.workouts.length, 2)
  await b
    .post('/api/auth')
    .send({ ...credentials, email: 'second@example.org', profile: { ...profile, gym: 'Other gym' } })
    .expect(200)
  await b.post('/api/workouts').send(workout).expect(403)
  await b.get('/api/leaders?scope=gym').expect(200, [])
  const ranks = (await b.get('/api/leaders')).body
  assert.deepEqual(ranks, [{ name: profile.name, gym: profile.gym, reps: 18, me: false, rank: 1 }])
  assert.equal((await a.get('/api/leaders?period=all')).body[0].reps, 36)
  await a
    .put('/api/profile')
    .send({ ...profile, listed: false })
    .expect(200)
  await b.get('/api/leaders').expect(200, [])
  await a.post('/api/logout').send({}).expect(200)
  await a.get('/api/account').expect(401)
  await a.post('/api/auth').send(credentials).expect(200)
  await b.delete('/api/account').send({ owner: user.id, password: credentials.password }).expect(400)
  await a.delete('/api/account').send({ owner: user.id, password: 'wrong-password' }).expect(403)
  await a.get('/api/account').expect(200)
  await a.delete('/api/account').send({ owner: user.id, password: credentials.password }).expect(200)
  await a.get('/api/account').expect(401)
  await b.get('/api/account').expect(200)
  assert.equal((await db.query('SELECT id FROM pc_workouts WHERE uid=$1', [user.id])).length, 0)
  await db.close()
})
