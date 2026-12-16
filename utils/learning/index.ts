import { and, eq, inArray } from "drizzle-orm"
import { redirect } from "next/navigation"
import { db } from "@/db"
import { legacyResult, modulCompletion, submission } from "@/db/schema"
import { getSession } from "@/utils/auth"

const DAY = 24 * 60 * 60 * 1000

/** Today as YYYY-MM-DD in Indonesia (WIB), where the course runs. */
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(
    new Date(),
  )

/**
 * Whole days until the deadline: 0 on the deadline day itself (still open),
 * negative once it has passed. A modul without a deadline never closes.
 */
export const daysLeft = (deadline?: string | null) =>
  deadline
    ? Math.round((Date.parse(deadline) - Date.parse(today())) / DAY)
    : Number.POSITIVE_INFINITY

/** The signed-in user, or a redirect to the login page. */
export const requireUser = async () => {
  const session = await getSession()
  if (!session) redirect("/login")
  return {
    id: session.user.id,
    name: session.user.name,
    majorId: session.user.majorId,
    isLecturer: session.user.role === "lecturer",
  }
}

/** Moduls this student marked as complete. */
export const completedModuls = async (userId: string) => {
  const rows = await db
    .select({ modulId: modulCompletion.modulId })
    .from(modulCompletion)
    .where(eq(modulCompletion.userId, userId))
  return new Set(rows.map((row) => row.modulId))
}

/**
 * Total score per modul: the sum of the student's scores on the questions of
 * the assessment sections. Moduls finished on the Strapi site have no
 * per-question rows here, so their total is the one stored back then.
 */
export const modulScores = async (
  userId: string,
  moduls: { _id: string; assessmentKeys: (string | null)[] | null }[],
) => {
  const ids = moduls.map((modul) => modul._id)
  if (!ids.length) return new Map<string, number>()
  const [rows, legacy] = await Promise.all([
    db
      .select({
        modulId: submission.modulId,
        questionKey: submission.questionKey,
        score: submission.score,
      })
      .from(submission)
      .where(
        and(eq(submission.userId, userId), inArray(submission.modulId, ids)),
      ),
    db
      .select({
        modulId: legacyResult.modulId,
        totalScore: legacyResult.totalScore,
      })
      .from(legacyResult)
      .where(
        and(
          eq(legacyResult.userId, userId),
          inArray(legacyResult.modulId, ids),
        ),
      ),
  ])

  const scores = new Map<string, number>()
  for (const modul of moduls) {
    const keys = new Set(modul.assessmentKeys)
    const own = rows.filter((row) => row.modulId === modul._id)
    const old = legacy.find((row) => row.modulId === modul._id)
    const total = own.length
      ? own
          .filter((row) => keys.has(row.questionKey))
          .reduce((sum, row) => sum + row.score, 0)
      : (old?.totalScore ?? 0)
    scores.set(modul._id, Math.round(total * 100) / 100)
  }
  return scores
}
