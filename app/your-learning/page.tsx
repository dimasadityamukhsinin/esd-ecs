import type { Metadata } from "next"
import fetchMetadata from "@/utils/fetchMetadata"
import YourLearningPage from "./index"
import { loadLearning } from "./utils"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(null, "Your Learning")

export default async function Page() {
  const { settingAPI, moduls } = await loadLearning("assignment")
  return (
    <YourLearningPage
      settingAPI={settingAPI}
      moduls={moduls}
      tab="assignment"
    />
  )
}
