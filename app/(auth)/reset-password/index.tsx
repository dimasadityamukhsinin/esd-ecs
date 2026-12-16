"use client"

import { useActionState } from "react"
import FormField from "@/components/atoms/form-field"
import Link from "@/components/atoms/link"
import SubmitButton from "@/components/atoms/submit-button"
import AuthCard from "@/components/molecules/auth-card"
import type { SettingData } from "@/types"
import { resetPassword } from "./actions"

interface ResetPasswordPageProps {
  settingAPI: SettingData | null
  token: string
  /** Better Auth sends `?error=INVALID_TOKEN` for an expired link. */
  expired: boolean
}

const ResetPasswordPage = ({
  settingAPI,
  token,
  expired,
}: ResetPasswordPageProps) => {
  const [state, action] = useActionState(
    resetPassword,
    expired
      ? { error: "This reset link has expired. Ask for a new one." }
      : undefined,
  )

  return (
    <AuthCard
      settingAPI={settingAPI}
      state={state}
      footer={<Link href="/forgot-password">Send a new link</Link>}
    >
      <form action={action} className="px-5 py-7">
        <input type="hidden" name="token" value={token} />
        <FormField
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <FormField
          label="Repeat the new password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <SubmitButton>Save password</SubmitButton>
      </form>
    </AuthCard>
  )
}

export default ResetPasswordPage
