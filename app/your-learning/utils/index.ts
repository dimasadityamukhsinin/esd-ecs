import { redirect } from "next/navigation"
import type { MODUL_LIST_QUERY_RESULT } from "@/sanity.types"
import fetchPageData from "@/utils/fetchPageData"
import {
  completedModuls,
  daysLeft,
  modulScores,
  requireUser,
} from "@/utils/learning"
import { MODUL_LIST_QUERY } from "../queries"
import type { LearningTab, ModulCard } from "../types"

/** Data for one tab of Your Learning; shared by the three tab pages. */
export const loadLearning = async (tab: LearningTab) => {
  const user = await requireUser()
  // Lecturers have no major; they open moduls from the home page for now.
  if (user.isLecturer) redirect("/")

  const { settingAPI, modulsAPI } = await fetchPageData<{
    modulsAPI: MODUL_LIST_QUERY_RESULT
  }>({
    modulsAPI: { query: MODUL_LIST_QUERY, params: { majorId: user.majorId } },
  })
  const completed = await completedModuls(user.id)

  const all: ModulCard[] = (modulsAPI ?? []).map((modul, i) => ({
    ...modul,
    number: i + 1,
    daysLeft: daysLeft(modul.deadline),
  }))
  const shown = all.filter((modul) => {
    if (tab === "completed") return completed.has(modul._id)
    if (completed.has(modul._id)) return false
    return tab === "missed" ? modul.daysLeft < 0 : modul.daysLeft >= 0
  })

  if (tab === "completed") {
    const scores = await modulScores(user.id, shown)
    for (const modul of shown) modul.score = scores.get(modul._id) ?? 0
  }
  return { settingAPI, moduls: shown }
}
