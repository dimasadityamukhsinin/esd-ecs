import { notFound, redirect } from "next/navigation"
import { sanityFetch } from "@/sanity/lib/fetch"
import type { MODUL_QUERY_RESULT } from "@/sanity.types"
import { completedModuls, daysLeft, requireUser } from "@/utils/learning"
import { MODUL_QUERY } from "../queries"

export type Modul = NonNullable<MODUL_QUERY_RESULT>
export type Section = NonNullable<Modul["sections"]>[number]

/**
 * The modul behind a URL, if this user may open it. Students only see the
 * moduls of their own major. Answering also needs the modul to be open (not
 * past the deadline, not marked complete); `forAnswering: false` relaxes
 * that, e.g. for reading the conversation. Lecturers can open every modul
 * as a preview, but never answer.
 */
export const loadModul = async (slug: string, forAnswering = true) => {
  const user = await requireUser()
  const modul = await sanityFetch<MODUL_QUERY_RESULT>({
    query: MODUL_QUERY,
    params: { slug },
  })
  if (!modul) notFound()
  if (user.isLecturer) return { user, modul, completed: false }

  if (modul.majorId !== user.majorId) notFound()
  const completed = (await completedModuls(user.id)).has(modul._id)
  if (forAnswering) {
    if (completed) redirect("/your-learning/completed")
    if (daysLeft(modul.deadline) < 0) redirect("/your-learning/missed")
  }
  return { user, modul, completed }
}
