import { and, type Column, eq, ne, or, sql } from "drizzle-orm"
import { db } from "@/db"
import { user } from "@/db/schema"

const MAX_NAME = 100
const MAX_USERNAME = 50

/**
 * Checks a name + username pair from a form. Spaces stay allowed in usernames
 * (some imported accounts have them), but "@" is not: login treats anything
 * with "@" as an email address.
 */
export const profileError = (name: string, username: string) => {
  if (name.length > MAX_NAME)
    return `Keep the name under ${MAX_NAME} characters.`
  if (username.length > MAX_USERNAME) {
    return `Keep the username under ${MAX_USERNAME} characters.`
  }
  if (username.includes("@")) return "A username can't contain @."
  return null
}

const lower = (column: Column, value: string) =>
  sql`lower(${column}) = lower(${value})`

/**
 * Whether another account already uses this username, email or NIM. Usernames
 * and emails are compared case-insensitively, like login does: two usernames
 * that differ only in case would make username login ambiguous.
 */
export const accountTaken = async (
  fields: { username: string; email?: string; nim?: string },
  exceptUserId?: string,
) => {
  const matches = [lower(user.username, fields.username)]
  if (fields.email) matches.push(lower(user.email, fields.email))
  if (fields.nim) matches.push(eq(user.nim, fields.nim))
  const [found] = await db
    .select({ id: user.id })
    .from(user)
    .where(
      and(or(...matches), exceptUserId ? ne(user.id, exceptUserId) : undefined),
    )
    .limit(1)
  return !!found
}
