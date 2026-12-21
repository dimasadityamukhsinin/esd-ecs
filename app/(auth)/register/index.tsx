"use client"

import { useActionState } from "react"
import FormField from "@/components/atoms/form-field"
import Link from "@/components/atoms/link"
import SubmitButton from "@/components/atoms/submit-button"
import AuthCard from "@/components/molecules/auth-card"
import type { MAJORS_QUERY_RESULT } from "@/sanity.types"
import type { SettingData } from "@/types"
import { register } from "./actions"

interface RegisterPageProps {
  settingAPI: SettingData | null
  majors: MAJORS_QUERY_RESULT
}

const RegisterPage = ({ settingAPI, majors }: RegisterPageProps) => {
  const [state, action] = useActionState(register, undefined)

  return (
    <AuthCard
      settingAPI={settingAPI}
      state={state}
      footer={<Link href="/login">Already registered? Login</Link>}
    >
      <form action={action} className="px-5 py-7">
        <FormField label="Full Name" name="name" autoComplete="name" required />
        <FormField label="NIM" name="nim" inputMode="numeric" required />
        <FormField label="Major" name="majorId">
          <select
            id="majorId"
            name="majorId"
            required
            defaultValue=""
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          >
            <option value="" disabled>
              Choose your major
            </option>
            {majors.map((major) => (
              <option key={major._id} value={major._id}>
                {major.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField
          label="Username"
          name="username"
          autoComplete="username"
          required
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <FormField
          label="Confirm Password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <SubmitButton>Register</SubmitButton>
      </form>
    </AuthCard>
  )
}

export default RegisterPage
