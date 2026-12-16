import type { Metadata } from "next"
import FormField from "@/components/atoms/form-field"
import ActionForm from "@/components/molecules/action-form"
import { getSession } from "@/utils/auth"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import { requireUser } from "@/utils/learning"
import { updateProfile } from "./actions"
import AccountShell from "./components/account-shell"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(null, "Your Account")

export default async function Page() {
  await requireUser()
  const [{ settingAPI }, session] = await Promise.all([
    fetchPageData(),
    getSession(),
  ])
  return (
    <AccountShell settingAPI={settingAPI} active="/account">
      <ActionForm action={updateProfile} submitLabel="Save">
        <FormField
          label="Username"
          name="username"
          autoComplete="username"
          defaultValue={session?.user.username}
          required
        />
        <FormField
          label="Full Name"
          name="name"
          autoComplete="name"
          defaultValue={session?.user.name}
          required
        />
        {session?.user.nim && (
          <p className="mb-5 text-sm text-gray-500">
            NIM {session.user.nim} — ask your lecturer if this is wrong.
          </p>
        )}
      </ActionForm>
    </AccountShell>
  )
}
