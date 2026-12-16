import { eq, sql } from "drizzle-orm"
import type { Metadata } from "next"
import { db } from "@/db"
import { comment, user as userTable } from "@/db/schema"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import { MODUL_METADATA_QUERY } from "../queries"
import { loadModul } from "../utils/access"
import ConversationsPage from "./index"
import type { Thread } from "./types"

export const revalidate = 60

type Params = Promise<{ slug: string }>

export const generateMetadata = async ({
  params,
}: {
  params: Params
}): Promise<Metadata> => {
  const { slug } = await params
  return fetchMetadata(
    { query: MODUL_METADATA_QUERY, params: { slug } },
    "Conversations",
  )
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params
  const [{ user, modul }, { settingAPI }] = await Promise.all([
    loadModul(slug, false),
    fetchPageData(),
  ])

  const rows = await db
    .select({
      id: comment.id,
      parentId: comment.parentId,
      content: comment.content,
      createdAt: comment.createdAt,
      author: userTable.name,
      role: userTable.role,
      likes: sql<number>`(SELECT count(*)::int FROM comment_like l WHERE l.comment_id = ${comment.id})`,
      liked: sql<boolean>`EXISTS (SELECT 1 FROM comment_like l WHERE l.comment_id = ${comment.id} AND l.user_id = ${user.id})`,
      canDelete: user.isLecturer
        ? sql<boolean>`true`
        : sql<boolean>`${comment.userId} = ${user.id}`,
    })
    .from(comment)
    .innerJoin(userTable, eq(userTable.id, comment.userId))
    .where(eq(comment.modulId, modul._id))
    .orderBy(comment.createdAt)

  // Newest conversation first; replies in the order they were written.
  const threads: Thread[] = rows
    .filter((row) => !row.parentId)
    .reverse()
    .map((row) => ({
      ...row,
      replies: rows.filter((reply) => reply.parentId === row.id),
    }))

  return (
    <ConversationsPage
      settingAPI={settingAPI}
      slug={slug}
      title={modul.title}
      sections={(modul.sections ?? []).map((s) => ({
        title: s.title,
        description: s.description ?? null,
      }))}
      userName={user.name}
      threads={threads}
    />
  )
}
