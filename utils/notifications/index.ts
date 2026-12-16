import { sql } from "drizzle-orm"
import { db } from "@/db"

/** Notifications for everyone, or addressed to this user. */
const visibleTo = (userId: string) => sql`(
  n.to_all OR EXISTS (
    SELECT 1 FROM notification_recipient r
    WHERE r.notification_id = n.id AND r.user_id = ${userId}
  )
)`

export const hasUnreadNotifications = async (userId: string) => {
  const { rows } = await db.execute<{ unread: boolean }>(sql`
    SELECT EXISTS (
      SELECT 1 FROM notification n
      WHERE ${visibleTo(userId)}
      AND NOT EXISTS (
        SELECT 1 FROM notification_read nr
        WHERE nr.notification_id = n.id AND nr.user_id = ${userId}
      )
    ) AS unread
  `)
  return rows[0]?.unread ?? false
}
