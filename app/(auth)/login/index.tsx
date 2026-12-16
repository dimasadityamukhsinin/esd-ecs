"use client"

import { useActionState } from "react"
import FormField from "@/components/atoms/form-field"
import Link from "@/components/atoms/link"
import SubmitButton from "@/components/atoms/submit-button"
import AuthCard from "@/components/molecules/auth-card"
import type { SettingData } from "@/types"
import { login } from "./actions"

interface LoginPageProps {
  settingAPI: SettingData | null
  passwordReset: boolean
}

const LoginPage = ({ settingAPI, passwordReset }: LoginPageProps) => {
  const [state, action] = useActionState(
    login,
    passwordReset
      ? { success: "Your password was changed. Log in with the new one." }
      : undefined,
  )

  return (
    <AuthCard
      settingAPI={settingAPI}
      state={state}
      footer={
        <>
          <Link href="/register">Register</Link>
          <Link href="/forgot-password">Forgotten Password?</Link>
        </>
      }
    >
      <form action={action} className="px-5 py-7">
        <FormField
          label="Username or email"
          name="identifier"
          autoComplete="username"
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <SubmitButton>Login</SubmitButton>
      </form>
    </AuthCard>
  )
}

export default LoginPage
