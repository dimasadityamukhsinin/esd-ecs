import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "@/components/atoms/link"
import { sanityFetch } from "@/sanity/lib/fetch"
import type { DASHBOARD_MODUL_QUERY_RESULT } from "@/sanity.types"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import { requireLecturer } from "@/utils/learning"
import DashboardShell from "../components/dashboard-shell"
import { DASHBOARD_MODUL_QUERY } from "../queries"
import { modulResults } from "../utils"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(null, "Results")

const date = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(
    new Date(iso),
  )

export default async function Page({
  params,
}: {
  params: Promise<{ modulId: string }>
}) {
  await requireLecturer()
  const { modulId } = await params
  const [{ settingAPI }, modul] = await Promise.all([
    fetchPageData(),
    sanityFetch<DASHBOARD_MODUL_QUERY_RESULT>({
      query: DASHBOARD_MODUL_QUERY,
      params: { id: modulId },
    }),
  ])
  if (!modul) notFound()
  const results = await modulResults(modul)
  const finished = results.filter((r) => r.finishedAt)

  return (
    <DashboardShell settingAPI={settingAPI} active="/dashboard">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-medium">{modul.title}</h2>
          <p className="text-gray-500">
            {modul.major} · {finished.length} of {results.length} students
            completed
          </p>
        </div>
        <a
          href={`/dashboard/${modul._id}/csv`}
          download
          className="bg-blue-800 px-3 py-2 font-medium text-white"
        >
          Download CSV
        </a>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b text-sm text-gray-500">
            <tr>
              <th className="py-2 pr-4 font-medium">Name</th>
              <th className="py-2 pr-4 font-medium">NIM</th>
              <th className="py-2 pr-4 font-medium">Completed</th>
              <th className="py-2 pr-4 font-medium">Questions answered</th>
              <th className="py-2 text-right font-medium">Score</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.id} className="border-b">
                <td className="py-2 pr-4">
                  {r.name}
                  <span className="block text-sm text-gray-500">
                    {r.username}
                  </span>
                </td>
                <td className="py-2 pr-4">{r.nim}</td>
                <td className="py-2 pr-4">
                  {r.finishedAt ? date(r.finishedAt) : "—"}
                </td>
                <td className="py-2 pr-4">{r.answered || "—"}</td>
                <td className="py-2 text-right font-medium">
                  {r.finishedAt || r.answered ? `${r.score} / 100` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link href="/dashboard" className="text-blue-800">
        ← All modules
      </Link>
    </DashboardShell>
  )
}
