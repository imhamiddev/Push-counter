import { PGlite } from '@electric-sql/pglite'
import { schema, type Query } from './api.ts'

export async function local(path?: string) {
  const db = new PGlite(path)
  await db.exec(schema.join(';'))
  const query: Query = async (sql, params = []) =>
    (await db.query<Record<string, unknown>>(sql, params)).rows
  return { query, close: () => db.close() }
}
