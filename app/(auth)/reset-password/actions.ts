"use server"

import { redirect } from "next/navigation"
import type { FormState } from "@/components/molecules/auth-card"
import { auth } from "@/utils/auth"

export const resetPassword = async (
  _: FormState,
  formData: FormData,
): Promise<FormState> => {
  const token = String(formData.get("token") ?? "")
  const password = String(formData.get("password") ?? "")
  if (password.length < 8) {
    return { error: "The password needs at least 8 characters." }
  }
  if (password !== formData.get("confirm")) {
    return { error: "The passwords don't match." }
  }
  try {
    await auth.api.resetPassword({ body: { token, newPassword: password } })
  } catch {
    return {
      error:
        "This reset link has expired or was already used. Ask for a new one.",
    }
  }
  redirect("/login?reset=1")
}
