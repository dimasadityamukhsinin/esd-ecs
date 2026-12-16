import type { Metadata } from "next"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import { requireUser } from "@/utils/learning"
import { notificationsFor } from "@/utils/notifications"
import NotificationsPage from "./index"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(null, "Notifications")

export default async function Page() {
  const user = await requireUser()
  const [{ settingAPI }, notifications] = await Promise.all([
    fetchPageData(),
    notificationsFor(user.id),
  ])
  return (
    <NotificationsPage settingAPI={settingAPI} notifications={notifications} />
  )
}
