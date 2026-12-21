"use server"

import { and, eq, inArray } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import {
  notification,
  notificationRecipient,
  user as userTable,
} from "@/db/schema"
import type { FormState } from "@/types"
import { formId } from "@/utils/formId"
import { requireLecturer } from "@/utils/learning"

const MAX_LENGTH = 2000

/**
 * Sends to everyone, to one major (`major:<id>`), or to the ticked students.
 * Recipients are checked against the student list, never taken on trust.
 */
export const sendNotification = async (
  _: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireLecturer()
  const content = String(formData.get("content") ?? "").trim()
  const target = String(formData.get("target") ?? "all")
  if (!content) return { error: "Write the message first." }
  if (content.length > MAX_LENGTH) {
    return { error: `Keep it under ${MAX_LENGTH} characters.` }
  }

  let recipients: string[] = []
  if (target !== "all") {
    const students = eq(userTable.role, "student")
    const where = target.startsWith("major:")
      ? and(students, eq(userTable.majorId, target.slice("major:".length)))
      : and(
          students,
          inArray(userTable.id, formData.getAll("userIds").map(String)),
        )
    recipients = (
      await db.select({ id: userTable.id }).from(userTable).where(where)
    ).map((row) => row.id)
    if (!recipients.length) return { error: "Choose at least one student." }
  }

  const [created] = await db
    .insert(notification)
    .values({ content, toAll: target === "all" })
    .returning({ id: notification.id })
  if (recipients.length) {
    await db
      .insert(notificationRecipient)
      .values(
        recipients.map((userId) => ({ notificationId: created.id, userId })),
      )
  }
  revalidatePath("/", "layout")
  return {
    success:
      target === "all"
        ? "Sent to everyone."
        : `Sent to ${recipients.length} student${recipients.length === 1 ? "" : "s"}.`,
  }
}

export const deleteNotification = async (formData: FormData) => {
  await requireLecturer()
  const id = formId(formData, "id")
  if (id) await db.delete(notification).where(eq(notification.id, id))
  revalidatePath("/", "layout")
}
