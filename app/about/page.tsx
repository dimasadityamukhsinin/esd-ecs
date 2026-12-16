import type { Metadata } from "next"
import type { ABOUT_PAGE_QUERY_RESULT } from "@/sanity.types"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import AboutPage from "./index"
import { ABOUT_METADATA_QUERY, ABOUT_PAGE_QUERY } from "./queries"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(ABOUT_METADATA_QUERY, "About")

export default async function Page() {
  const { settingAPI, aboutAPI } = await fetchPageData<{
    aboutAPI: ABOUT_PAGE_QUERY_RESULT
  }>({ aboutAPI: ABOUT_PAGE_QUERY })

  return <AboutPage settingAPI={settingAPI} aboutAPI={aboutAPI} />
}
