"use server"

import { revalidatePath } from "next/cache"
import { requireUser } from "@/utils/learning"
import { markNotificationsRead } from "@/utils/notifications"

/** Form action: one notification when `id` is sent, otherwise all. */
export const markRead = async (formData: FormData) => {
  const user = await requireUser()
  const id = Number(formData.get("id")) || null
  await markNotificationsRead(user.id, id)
  revalidatePath("/", "layout")
}
