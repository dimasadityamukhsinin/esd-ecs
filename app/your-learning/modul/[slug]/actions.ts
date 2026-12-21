"use server"

import { and, eq } from "drizzle-orm"
import { redirect } from "next/navigation"
import { db } from "@/db"
import { modulCompletion, submission } from "@/db/schema"
import { grade, isQuestion } from "@/utils/grading"
import type { QuestionResult } from "./types"
import { loadModul } from "./utils/access"
import { solutionOf, toGradingAnswers } from "./utils/view"

type SubmitResult = QuestionResult | { error: string }

const MAX_ANSWERS = 200
const MAX_LENGTH = 300

/**
 * Grades one question on the server and stores it. A question is answered
 * once: a second submit returns the stored result instead.
 */
export const submitAnswer = async (
  slug: string,
  questionKey: string,
  answers: string[],
): Promise<SubmitResult> => {
  if (
    typeof slug !== "string" ||
    typeof questionKey !== "string" ||
    !Array.isArray(answers) ||
    answers.length > MAX_ANSWERS ||
    answers.some((a) => typeof a !== "string" || a.length > MAX_LENGTH)
  ) {
    return { error: "These answers can't be saved." }
  }
  const { user, modul } = await loadModul(slug)
  if (user.isLecturer) return { error: "Preview only: answers aren't saved." }

  const section = modul.sections?.find((s) =>
    s.blocks?.some((b) => b._key === questionKey),
  )
  const question = section?.blocks?.find((b) => b._key === questionKey)
  if (!section || !question || !isQuestion(question)) {
    return { error: "This question no longer exists. Reload the page." }
  }

  const seed = user.id + questionKey
  const graded = grade(question, toGradingAnswers(question, answers, seed))
  await db
    .insert(submission)
    .values({
      userId: user.id,
      modulId: modul._id,
      questionKey,
      answers,
      correct: graded.correct,
      score: graded.score,
    })
    .onConflictDoNothing()

  const [stored] = await db
    .select({ score: submission.score })
    .from(submission)
    .where(
      and(
        eq(submission.userId, user.id),
        eq(submission.modulId, modul._id),
        eq(submission.questionKey, questionKey),
      ),
    )
  return {
    score: stored?.score ?? graded.score,
    solution: section.assessment ? undefined : solutionOf(question),
  }
}

/** "Mark as complete": closes the modul for this student. */
export const markComplete = async (slug: string) => {
  const { user, modul } = await loadModul(slug)
  if (user.isLecturer) return
  await db
    .insert(modulCompletion)
    .values({ userId: user.id, modulId: modul._id })
    .onConflictDoNothing()
  redirect("/your-learning/completed")
}
