import type { MODUL_LIST_QUERY_RESULT } from "@/sanity.types"

export type LearningTab = "assignment" | "missed" | "completed"

export type ModulCard = MODUL_LIST_QUERY_RESULT[number] & {
  /** "Module 3": the position in the major's list, kept across tabs. */
  number: number
  daysLeft: number
  /** Only on the completed tab. */
  score?: number
}
