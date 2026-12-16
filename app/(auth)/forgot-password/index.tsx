"use client"

import { useActionState } from "react"
import FormField from "@/components/atoms/form-field"
import Link from "@/components/atoms/link"
import SubmitButton from "@/components/atoms/submit-button"
import AuthCard from "@/components/molecules/auth-card"
import type { SettingData } from "@/types"
import { requestReset } from "./actions"

const ForgotPasswordPage = ({
  settingAPI,
}: {
  settingAPI: SettingData | null
}) => {
  const [state, action] = useActionState(requestReset, undefined)

  return (
    <AuthCard
      settingAPI={settingAPI}
      state={state}
      footer={<Link href="/login">Back to login</Link>}
    >
      <form action={action} className="px-5 py-7">
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <SubmitButton>Send reset link</SubmitButton>
      </form>
    </AuthCard>
  )
}

export default ForgotPasswordPage
