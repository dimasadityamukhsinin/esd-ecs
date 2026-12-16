import { AiOutlineQuestionCircle } from "react-icons/ai"
import Layout from "@/components/templates/layout"
import type { SettingData } from "@/types"
import { cn } from "@/utils/cn"
import type { UserNotification } from "@/utils/notifications"
import { markRead } from "./actions"

const date = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(
    new Date(iso),
  )

interface NotificationsPageProps {
  settingAPI: SettingData | null
  notifications: UserNotification[]
}

const NotificationsPage = ({
  settingAPI,
  notifications,
}: NotificationsPageProps) => {
  const unread = notifications.filter((n) => !n.read).length
  return (
    <Layout settingData={settingAPI}>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-12 py-8 lg:pb-16">
        <div className="flex items-end justify-between gap-4">
          <h1 className="text-3xl font-medium">Notifications</h1>
          {unread > 1 && (
            <form action={markRead}>
              <button type="submit" className="font-medium text-blue-800">
                Mark all as read
              </button>
            </form>
          )}
        </div>
        {!notifications.length && (
          <p className="text-gray-500">No notifications yet.</p>
        )}
        <ul className="flex flex-col gap-10">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={cn(
                "flex flex-col gap-3 border-b pb-4",
                n.read && "text-gray-500",
              )}
            >
              <div className="flex gap-3">
                <AiOutlineQuestionCircle
                  size={24}
                  aria-hidden
                  className="shrink-0"
                />
                <p className="grow whitespace-pre-line">{n.content}</p>
                <time dateTime={n.createdAt} className="shrink-0 text-gray-500">
                  {date(n.createdAt)}
                </time>
              </div>
              {!n.read && (
                <form action={markRead} className="flex justify-end">
                  <input type="hidden" name="id" value={n.id} />
                  <button type="submit" className="font-medium text-blue-800">
                    Mark as read
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Layout>
  )
}

export default NotificationsPage
