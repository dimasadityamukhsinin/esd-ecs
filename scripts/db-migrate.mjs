/**
 * Runs SQL files against DATABASE_URL, in order:
 *   node --env-file=.env.local scripts/db-migrate.mjs db/migrations/0001_init.sql [more.sql …]
 * Node ≥ 22 has a global WebSocket, which the Neon Pool needs.
 */
import { readFile } from "node:fs/promises"
import { Pool } from "@neondatabase/serverless"

const files = process.argv.slice(2)
if (!process.env.DATABASE_URL || files.length === 0) {
  process.stderr.write(
    "Usage: node --env-file=.env.local scripts/db-migrate.mjs <file.sql> [...]\n",
  )
  process.exit(1)
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
try {
  for (const file of files) {
    await pool.query(await readFile(file, "utf8"))
    process.stdout.write(`✓ ${file}\n`)
  }
} finally {
  await pool.end()
}
