import type { Metadata } from "next"
import FormField from "@/components/atoms/form-field"
import ActionForm from "@/components/molecules/action-form"
import { getSession } from "@/utils/auth"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import { requireUser } from "@/utils/learning"
import { changeEmail } from "../actions"
import AccountShell from "../components/account-shell"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(null, "Change Email")

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ changed?: string; error?: string }>
}) {
  await requireUser()
  const [{ settingAPI }, session, { changed, error }] = await Promise.all([
    fetchPageData(),
    getSession(),
    searchParams,
  ])
  const initial = changed
    ? { success: "Your email address was changed." }
    : error
      ? { error: "That link has expired. Ask for a new one below." }
      : undefined

  return (
    <AccountShell settingAPI={settingAPI} active="/account/email">
      <p>
        Current email: <strong>{session?.user.email}</strong>
      </p>
      <ActionForm
        action={changeEmail}
        initial={initial}
        submitLabel="Send link"
      >
        <FormField
          label="New email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <p className="mb-5 text-sm text-gray-500">
          We email a link to the new address. The change happens once you open
          it.
        </p>
      </ActionForm>
    </AccountShell>
  )
}
