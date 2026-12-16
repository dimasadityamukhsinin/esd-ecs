import { sql } from "drizzle-orm"
import { db } from "@/db"

/** Notifications for everyone, or addressed to this user. */
const visibleTo = (userId: string) => sql`(
  n.to_all OR EXISTS (
    SELECT 1 FROM notification_recipient r
    WHERE r.notification_id = n.id AND r.user_id = ${userId}
  )
)`

const readBy = (userId: string) => sql`EXISTS (
  SELECT 1 FROM notification_read nr
  WHERE nr.notification_id = n.id AND nr.user_id = ${userId}
)`

export const hasUnreadNotifications = async (userId: string) => {
  const { rows } = await db.execute<{ unread: boolean }>(sql`
    SELECT EXISTS (
      SELECT 1 FROM notification n
      WHERE ${visibleTo(userId)} AND NOT ${readBy(userId)}
    ) AS unread
  `)
  return rows[0]?.unread ?? false
}

export type UserNotification = {
  id: number
  content: string
  createdAt: string
  read: boolean
}

/** This user's notifications, newest first. */
export const notificationsFor = async (userId: string) => {
  const { rows } = await db.execute<{
    id: number
    content: string
    created_at: string
    read: boolean
  }>(sql`
    SELECT n.id, n.content, n.created_at, ${readBy(userId)} AS read
    FROM notification n
    WHERE ${visibleTo(userId)}
    ORDER BY n.created_at DESC
  `)
  return rows.map(
    (row): UserNotification => ({
      id: row.id,
      content: row.content,
      createdAt: new Date(row.created_at).toISOString(),
      read: row.read,
    }),
  )
}

/** Marks one notification (or all when `id` is null) as read, if visible. */
export const markNotificationsRead = async (
  userId: string,
  id: number | null,
) => {
  await db.execute(sql`
    INSERT INTO notification_read (notification_id, user_id)
    SELECT n.id, ${userId} FROM notification n
    WHERE ${visibleTo(userId)} AND (${id}::int IS NULL OR n.id = ${id})
    ON CONFLICT DO NOTHING
  `)
}
