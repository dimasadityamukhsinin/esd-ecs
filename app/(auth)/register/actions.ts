"use server"

import { eq, or } from "drizzle-orm"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import type { FormState } from "@/components/molecules/auth-card"
import { db } from "@/db"
import { user } from "@/db/schema"
import { sanityFetch } from "@/sanity/lib/fetch"
import type { MAJORS_QUERY_RESULT } from "@/sanity.types"
import { auth } from "@/utils/auth"
import { MAJORS_QUERY } from "./queries"

export const register = async (
  _: FormState,
  formData: FormData,
): Promise<FormState> => {
  const field = (name: string) => String(formData.get(name) ?? "").trim()
  const name = field("name")
  const nim = field("nim")
  const majorId = field("majorId")
  const username = field("username")
  const email = field("email").toLowerCase()
  const password = String(formData.get("password") ?? "")

  if (!name || !nim || !majorId || !username || !email || !password) {
    return { error: "Please fill in every field." }
  }
  if (!/^\d+$/.test(nim)) return { error: "NIM may only contain numbers." }
  if (password.length < 8) {
    return { error: "The password needs at least 8 characters." }
  }
  const majors = await sanityFetch<MAJORS_QUERY_RESULT>({ query: MAJORS_QUERY })
  if (!majors?.some((major) => major._id === majorId)) {
    return { error: "Please choose your major." }
  }

  const [taken] = await db
    .select({ id: user.id })
    .from(user)
    .where(
      or(eq(user.username, username), eq(user.email, email), eq(user.nim, nim)),
    )
    .limit(1)
  if (taken) return { error: "Username, email or NIM already in use!" }

  try {
    await auth.api.signUpEmail({
      body: { name, email, password, username, nim, majorId },
      headers: await headers(),
    })
  } catch {
    return { error: "Could not create the account. Check the email address." }
  }
  redirect("/")
}
