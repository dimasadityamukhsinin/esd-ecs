import { count, desc, eq } from "drizzle-orm"
import type { Metadata } from "next"
import { db } from "@/db"
import {
  notification,
  notificationRecipient,
  user as userTable,
} from "@/db/schema"
import type { DASHBOARD_MAJORS_QUERY_RESULT } from "@/sanity.types"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import { requireLecturer } from "@/utils/learning"
import DashboardShell from "../components/dashboard-shell"
import { DASHBOARD_MAJORS_QUERY } from "../queries"
import NotificationsAdmin from "./index"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(null, "Send Notifications")

export default async function Page() {
  await requireLecturer()
  const [{ settingAPI, majorsAPI }, students, sent] = await Promise.all([
    fetchPageData<{ majorsAPI: DASHBOARD_MAJORS_QUERY_RESULT }>({
      majorsAPI: DASHBOARD_MAJORS_QUERY,
    }),
    db
      .select({
        id: userTable.id,
        name: userTable.name,
        nim: userTable.nim,
        majorId: userTable.majorId,
      })
      .from(userTable)
      .where(eq(userTable.role, "student"))
      .orderBy(userTable.name),
    db
      .select({
        id: notification.id,
        content: notification.content,
        toAll: notification.toAll,
        createdAt: notification.createdAt,
        recipients: count(notificationRecipient.userId),
      })
      .from(notification)
      .leftJoin(
        notificationRecipient,
        eq(notificationRecipient.notificationId, notification.id),
      )
      .groupBy(notification.id)
      .orderBy(desc(notification.createdAt)),
  ])

  return (
    <DashboardShell settingAPI={settingAPI} active="/dashboard/notifications">
      <NotificationsAdmin
        majors={majorsAPI ?? []}
        students={students}
        sent={sent.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() }))}
      />
    </DashboardShell>
  )
}
