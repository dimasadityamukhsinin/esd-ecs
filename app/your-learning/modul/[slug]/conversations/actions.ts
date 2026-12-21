"use server"

import { and, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { comment, commentLike } from "@/db/schema"
import { formId } from "@/utils/formId"
import { loadModul } from "../utils/access"

export type CommentState = { error?: string; ok?: number } | undefined

const MAX_LENGTH = 2000

const commentInModul = async (id: number, modulId: string) => {
  const [found] = await db
    .select({ id: comment.id, parentId: comment.parentId })
    .from(comment)
    .where(and(eq(comment.id, id), eq(comment.modulId, modulId)))
  return found
}

/** New comment, or a reply when `parentId` is set (one level deep). */
export const postComment = async (
  slug: string,
  _: CommentState,
  formData: FormData,
): Promise<CommentState> => {
  const content = String(formData.get("content") ?? "").trim()
  if (!content) return { error: "Write something first." }
  if (content.length > MAX_LENGTH) {
    return { error: `Keep it under ${MAX_LENGTH} characters.` }
  }
  const { user, modul } = await loadModul(slug, false)

  let parentId = formId(formData, "parentId")
  if (parentId) {
    const parent = await commentInModul(parentId, modul._id)
    if (!parent) return { error: "That comment was removed." }
    parentId = parent.parentId ?? parent.id
  }
  await db
    .insert(comment)
    .values({ modulId: modul._id, userId: user.id, parentId, content })
  revalidatePath(`/your-learning/modul/${slug}/conversations`)
  return { ok: Date.now() }
}

/** Authors can delete their own comment; lecturers any (with its replies). */
export const deleteComment = async (slug: string, formData: FormData) => {
  const id = formId(formData, "commentId")
  const { user, modul } = await loadModul(slug, false)
  if (!id) return
  await db
    .delete(comment)
    .where(
      and(
        eq(comment.id, id),
        eq(comment.modulId, modul._id),
        user.isLecturer ? undefined : eq(comment.userId, user.id),
      ),
    )
  revalidatePath(`/your-learning/modul/${slug}/conversations`)
}

export const toggleLike = async (slug: string, formData: FormData) => {
  const id = formId(formData, "commentId")
  const { user, modul } = await loadModul(slug, false)
  if (!id || !(await commentInModul(id, modul._id))) return

  const removed = await db
    .delete(commentLike)
    .where(and(eq(commentLike.commentId, id), eq(commentLike.userId, user.id)))
    .returning()
  if (!removed.length) {
    await db
      .insert(commentLike)
      .values({ commentId: id, userId: user.id })
      .onConflictDoNothing()
  }
  revalidatePath(`/your-learning/modul/${slug}/conversations`)
}
