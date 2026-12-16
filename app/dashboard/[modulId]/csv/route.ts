import { sanityFetch } from "@/sanity/lib/fetch"
import type { DASHBOARD_MODUL_QUERY_RESULT } from "@/sanity.types"
import { getSession } from "@/utils/auth"
import { DASHBOARD_MODUL_QUERY } from "../../queries"
import { modulResults } from "../../utils"

/** Quote a CSV cell; a leading = + - @ is defused so Excel doesn't run it. */
const cell = (value: string | number) => {
  const text = String(value)
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text
  return `"${safe.replaceAll('"', '""')}"`
}

export async function GET(
  _: Request,
  { params }: { params: Promise<{ modulId: string }> },
) {
  const session = await getSession()
  if (session?.user.role !== "lecturer") {
    return new Response("Not found", { status: 404 })
  }
  const { modulId } = await params
  const modul = await sanityFetch<DASHBOARD_MODUL_QUERY_RESULT>({
    query: DASHBOARD_MODUL_QUERY,
    params: { id: modulId },
  })
  if (!modul) return new Response("Not found", { status: 404 })

  const rows = (await modulResults(modul)).map((r) =>
    [
      r.name,
      r.nim,
      r.username,
      r.email,
      r.finishedAt ?? "",
      r.answered,
      r.score,
    ]
      .map(cell)
      .join(","),
  )
  const header = [
    "Name",
    "NIM",
    "Username",
    "Email",
    "Completed",
    "Answered",
    "Score",
  ]
    .map(cell)
    .join(",")
  const file = `${modul.slug ?? modul._id}-results.csv`
  // BOM so Excel opens the UTF-8 names correctly.
  return new Response(`﻿${[header, ...rows].join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${file}"`,
      "Cache-Control": "private, no-store",
    },
  })
}
