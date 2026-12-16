import { and, count, eq, inArray } from "drizzle-orm"
import { db } from "@/db"
import {
  legacyResult,
  modulCompletion,
  submission,
  user as userTable,
} from "@/db/schema"
import { totalScore } from "@/utils/learning"

export type StudentResult = {
  id: string
  name: string
  nim: string
  username: string
  email: string
  finishedAt: string | null
  answered: number
  score: number
}

/** Students per major, and how many finished each modul. */
export const overviewCounts = async () => {
  const [students, finished] = await Promise.all([
    db
      .select({ majorId: userTable.majorId, total: count() })
      .from(userTable)
      .where(eq(userTable.role, "student"))
      .groupBy(userTable.majorId),
    db
      .select({ modulId: modulCompletion.modulId, total: count() })
      .from(modulCompletion)
      .groupBy(modulCompletion.modulId),
  ])
  return {
    studentsByMajor: new Map(students.map((r) => [r.majorId, r.total])),
    finishedByModul: new Map(finished.map((r) => [r.modulId, r.total])),
  }
}

/** Every student of the modul's major with their result (see `totalScore`). */
export const modulResults = async (modul: {
  _id: string
  majorId: string | null
  assessmentKeys: (string | null)[] | null
}): Promise<StudentResult[]> => {
  const students = await db
    .select({
      id: userTable.id,
      name: userTable.name,
      nim: userTable.nim,
      username: userTable.username,
      email: userTable.email,
    })
    .from(userTable)
    .where(
      and(
        eq(userTable.role, "student"),
        eq(userTable.majorId, modul.majorId ?? ""),
      ),
    )
    .orderBy(userTable.name)
  const ids = students.map((s) => s.id)
  if (!ids.length) return []

  const [answers, legacy, finished] = await Promise.all([
    db
      .select({
        userId: submission.userId,
        questionKey: submission.questionKey,
        score: submission.score,
      })
      .from(submission)
      .where(
        and(eq(submission.modulId, modul._id), inArray(submission.userId, ids)),
      ),
    db
      .select({ userId: legacyResult.userId, total: legacyResult.totalScore })
      .from(legacyResult)
      .where(
        and(
          eq(legacyResult.modulId, modul._id),
          inArray(legacyResult.userId, ids),
        ),
      ),
    db
      .select({
        userId: modulCompletion.userId,
        finishedAt: modulCompletion.finishedAt,
      })
      .from(modulCompletion)
      .where(
        and(
          eq(modulCompletion.modulId, modul._id),
          inArray(modulCompletion.userId, ids),
        ),
      ),
  ])

  return students.map((student) => {
    const own = answers.filter((a) => a.userId === student.id)
    const done = finished.find((f) => f.userId === student.id)
    return {
      ...student,
      finishedAt: done ? done.finishedAt.toISOString() : null,
      answered: own.length,
      score: totalScore(
        own,
        modul.assessmentKeys,
        legacy.find((l) => l.userId === student.id)?.total,
      ),
    }
  })
}
