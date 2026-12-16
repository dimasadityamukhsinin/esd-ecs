import type { Metadata } from "next"
import FormField from "@/components/atoms/form-field"
import ActionForm from "@/components/molecules/action-form"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import { requireUser } from "@/utils/learning"
import { changePassword } from "../actions"
import AccountShell from "../components/account-shell"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(null, "Change Password")

export default async function Page() {
  await requireUser()
  const { settingAPI } = await fetchPageData()
  return (
    <AccountShell settingAPI={settingAPI} active="/account/password">
      <ActionForm action={changePassword} submitLabel="Save password">
        <FormField
          label="Current password"
          name="current"
          type="password"
          autoComplete="current-password"
          required
        />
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
      </ActionForm>
    </AccountShell>
  )
}
