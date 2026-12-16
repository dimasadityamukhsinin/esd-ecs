"use server"

import { and, eq, ne } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { db } from "@/db"
import { session as sessionTable, user as userTable } from "@/db/schema"
import type { FormState } from "@/types"
import { auth, getSession } from "@/utils/auth"
import { requireUser } from "@/utils/learning"

const text = (formData: FormData, name: string) =>
  String(formData.get(name) ?? "").trim()

export const updateProfile = async (
  _: FormState,
  formData: FormData,
): Promise<FormState> => {
  const user = await requireUser()
  const name = text(formData, "name")
  const username = text(formData, "username")
  if (!name || !username) return { error: "Please fill in both fields." }

  const [taken] = await db
    .select({ id: userTable.id })
    .from(userTable)
    .where(and(eq(userTable.username, username), ne(userTable.id, user.id)))
    .limit(1)
  if (taken) return { error: "That username is already in use." }

  await auth.api.updateUser({
    body: { name, username },
    headers: await headers(),
  })
  revalidatePath("/", "layout")
  return { success: "You've updated your profile." }
}

export const changeEmail = async (
  _: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  const email = text(formData, "email").toLowerCase()
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return { error: "Please enter a valid email address." }
  }
  try {
    await auth.api.changeEmail({
      body: { newEmail: email, callbackURL: "/account/email?changed=1" },
      headers: await headers(),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : ""
    return {
      error: /same/i.test(message)
        ? "That is already your email address."
        : "Couldn't change the email. Try again later.",
    }
  }
  // Same answer when the address belongs to someone else, so accounts can't
  // be discovered this way.
  return {
    success: `We sent a link to ${email}. Open it to start using the new address.`,
  }
}

export const changePassword = async (
  _: FormState,
  formData: FormData,
): Promise<FormState> => {
  const user = await requireUser()
  const currentPassword = String(formData.get("current") ?? "")
  const newPassword = String(formData.get("password") ?? "")
  if (newPassword.length < 8) {
    return { error: "The new password needs at least 8 characters." }
  }
  if (newPassword !== formData.get("confirm")) {
    return { error: "The new passwords don't match." }
  }
  try {
    await auth.api.changePassword({
      body: { currentPassword, newPassword },
      headers: await headers(),
    })
  } catch {
    return { error: "The current password is wrong." }
  }
  // Sign out other devices but keep this one. Better Auth's own
  // `revokeOtherSessions` replaces this session too, and its new cookie
  // doesn't reach the browser from a server action, which logged people out.
  const current = (await getSession())?.session.token ?? ""
  await db
    .delete(sessionTable)
    .where(
      and(eq(sessionTable.userId, user.id), ne(sessionTable.token, current)),
    )
  return {
    success: "You've updated your password. Other devices were signed out.",
  }
}
