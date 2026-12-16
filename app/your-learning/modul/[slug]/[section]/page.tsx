import { and, eq } from "drizzle-orm"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { db } from "@/db"
import { submission } from "@/db/schema"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import { MODUL_METADATA_QUERY } from "../queries"
import { loadModul } from "../utils/access"
import { toBlockViews } from "../utils/view"
import SectionPage from "./index"

export const revalidate = 60

type Params = Promise<{ slug: string; section: string }>

export const generateMetadata = async ({
  params,
}: {
  params: Params
}): Promise<Metadata> => {
  const { slug } = await params
  return fetchMetadata(
    { query: MODUL_METADATA_QUERY, params: { slug } },
    "Module",
  )
}

export default async function Page({ params }: { params: Params }) {
  const { slug, section: number } = await params
  const current = Number(number)
  const [{ user, modul }, { settingAPI }] = await Promise.all([
    loadModul(slug),
    fetchPageData(),
  ])
  const sections = modul.sections ?? []
  const section = Number.isInteger(current) ? sections[current - 1] : undefined
  if (!section) notFound()

  const rows = user.isLecturer
    ? []
    : await db
        .select({
          key: submission.questionKey,
          score: submission.score,
          answers: submission.answers,
        })
        .from(submission)
        .where(
          and(
            eq(submission.userId, user.id),
            eq(submission.modulId, modul._id),
          ),
        )
  const results = new Map(
    rows.map((row) => [row.key, { score: row.score, answers: row.answers }]),
  )

  return (
    <SectionPage
      settingAPI={settingAPI}
      slug={slug}
      title={modul.title}
      sections={sections.map((s) => ({
        title: s.title,
        description: s.description ?? null,
      }))}
      current={current}
      assessment={!!section.assessment}
      blocks={toBlockViews(section, user.id, results)}
      preview={user.isLecturer}
    />
  )
}
