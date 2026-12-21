"use server"

import { revalidatePath } from "next/cache"
import { formId } from "@/utils/formId"
import { requireUser } from "@/utils/learning"
import { markNotificationsRead } from "@/utils/notifications"

/** Form action: one notification when `id` is sent, otherwise all. */
export const markRead = async (formData: FormData) => {
  const user = await requireUser()
  const id = formId(formData, "id")
  await markNotificationsRead(user.id, id)
  revalidatePath("/", "layout")
}
