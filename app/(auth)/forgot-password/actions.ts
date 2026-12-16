"use server"

import type { FormState } from "@/components/molecules/auth-card"
import { auth } from "@/utils/auth"

export const requestReset = async (
  _: FormState,
  formData: FormData,
): Promise<FormState> => {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase()
  if (!email) return { error: "Please enter your email address." }
  try {
    await auth.api.requestPasswordReset({
      body: { email, redirectTo: "/reset-password" },
    })
  } catch {
    return { error: "Please enter a valid email address." }
  }
  // Same answer whether or not the account exists.
  return {
    success:
      "If this email is registered, a link to reset your password is on its way.",
  }
}
