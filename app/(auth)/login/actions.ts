"use server"

import { eq, sql } from "drizzle-orm"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import type { FormState } from "@/components/molecules/auth-card"
import { db } from "@/db"
import { user } from "@/db/schema"
import { auth } from "@/utils/auth"

const WRONG = "Wrong username or password!"

/**
 * Strapi matched usernames case-insensitively. Two old accounts differ only in
 * case, so an exact match wins and an ambiguous one is refused.
 */
const findEmailByUsername = async (username: string) => {
  const [exact] = await db
    .select({ email: user.email })
    .from(user)
    .where(eq(user.username, username))
    .limit(1)
  if (exact) return exact.email
  const loose = await db
    .select({ email: user.email })
    .from(user)
    .where(sql`lower(${user.username}) = lower(${username})`)
    .limit(2)
  return loose.length === 1 ? loose[0].email : null
}

/** Accepts the username (as on the old site) or the email address. */
export const login = async (
  _: FormState,
  formData: FormData,
): Promise<FormState> => {
  const identifier = String(formData.get("identifier") ?? "").trim()
  const password = String(formData.get("password") ?? "")
  if (!identifier || !password) {
    return { error: "Please enter your username and password." }
  }

  let email = identifier.toLowerCase()
  if (!identifier.includes("@")) {
    const found = await findEmailByUsername(identifier)
    if (!found) return { error: WRONG }
    email = found
  }

  try {
    await auth.api.signInEmail({
      body: { email, password },
      headers: await headers(),
    })
  } catch {
    return { error: WRONG }
  }
  redirect("/")
}
