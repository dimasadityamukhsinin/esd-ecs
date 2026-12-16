import type { Metadata } from "next"
import { redirect } from "next/navigation"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import ResetPasswordPage from "./index"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(null, "Reset Password")

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>
}) {
  const { token, error } = await searchParams
  if (!token && !error) redirect("/forgot-password")
  const { settingAPI } = await fetchPageData()
  return (
    <ResetPasswordPage
      settingAPI={settingAPI}
      token={token ?? ""}
      expired={!!error}
    />
  )
}
