import type { Metadata } from "next"
import type { HOME_PAGE_QUERY_RESULT } from "@/sanity.types"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import HomePage from "./index"
import { HOME_METADATA_QUERY, HOME_PAGE_QUERY } from "./queries"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(HOME_METADATA_QUERY)

export default async function Page() {
  const { settingAPI, homeAPI } = await fetchPageData<{
    homeAPI: HOME_PAGE_QUERY_RESULT
  }>({ homeAPI: HOME_PAGE_QUERY })

  return <HomePage settingAPI={settingAPI} homeAPI={homeAPI} />
}
