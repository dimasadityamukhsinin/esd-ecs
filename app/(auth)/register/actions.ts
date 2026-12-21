"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { sanityFetch } from "@/sanity/lib/fetch"
import type { MAJORS_QUERY_RESULT } from "@/sanity.types"
import type { FormState } from "@/types"
import { accountTaken, profileError } from "@/utils/account"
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
  if (!/^\d{1,30}$/.test(nim)) return { error: "NIM may only contain numbers." }
  const invalid = profileError(name, username)
  if (invalid) return { error: invalid }
  if (password.length < 8) {
    return { error: "The password needs at least 8 characters." }
  }
  if (password !== formData.get("confirm")) {
    return { error: "The passwords don't match." }
  }
  const majors = await sanityFetch<MAJORS_QUERY_RESULT>({ query: MAJORS_QUERY })
  if (!majors?.some((major) => major._id === majorId)) {
    return { error: "Please choose your major." }
  }

  if (await accountTaken({ username, email, nim }))
    return { error: "Username, email or NIM already in use!" }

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
