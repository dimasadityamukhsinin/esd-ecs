import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getSession } from "@/utils/auth"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import LoginPage from "./index"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(null, "Login")

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string }>
}) {
  if (await getSession()) redirect("/")
  const [{ settingAPI }, { reset }] = await Promise.all([
    fetchPageData(),
    searchParams,
  ])
  return <LoginPage settingAPI={settingAPI} passwordReset={!!reset} />
}
