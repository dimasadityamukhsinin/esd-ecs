import type { Metadata } from "next"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import ForgotPasswordPage from "./index"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(null, "Forgot Password")

export default async function Page() {
  const { settingAPI } = await fetchPageData()
  return <ForgotPasswordPage settingAPI={settingAPI} />
}
