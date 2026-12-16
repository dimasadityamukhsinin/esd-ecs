import type { Metadata } from "next"
import { redirect } from "next/navigation"
import type { MAJORS_QUERY_RESULT } from "@/sanity.types"
import { getSession } from "@/utils/auth"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import RegisterPage from "./index"
import { MAJORS_QUERY } from "./queries"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(null, "Register")

export default async function Page() {
  if (await getSession()) redirect("/")
  const { settingAPI, majorsAPI } = await fetchPageData<{
    majorsAPI: MAJORS_QUERY_RESULT
  }>({ majorsAPI: MAJORS_QUERY })
  return <RegisterPage settingAPI={settingAPI} majors={majorsAPI} />
}
