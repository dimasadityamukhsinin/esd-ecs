import type { Metadata } from "next"
import Link from "@/components/atoms/link"
import type { DASHBOARD_MODULS_QUERY_RESULT } from "@/sanity.types"
import fetchMetadata from "@/utils/fetchMetadata"
import fetchPageData from "@/utils/fetchPageData"
import { daysLeft, requireLecturer } from "@/utils/learning"
import DashboardShell from "./components/dashboard-shell"
import { DASHBOARD_MODULS_QUERY } from "./queries"
import { overviewCounts } from "./utils"

export const revalidate = 60

export const generateMetadata = (): Promise<Metadata> =>
  fetchMetadata(null, "Dashboard")

export default async function Page() {
  await requireLecturer()
  const [{ settingAPI, modulsAPI }, counts] = await Promise.all([
    fetchPageData<{ modulsAPI: DASHBOARD_MODULS_QUERY_RESULT }>({
      modulsAPI: DASHBOARD_MODULS_QUERY,
    }),
    overviewCounts(),
  ])

  return (
    <DashboardShell settingAPI={settingAPI} active="/dashboard">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b text-sm text-gray-500">
            <tr>
              <th className="py-2 pr-4 font-medium">Module</th>
              <th className="py-2 pr-4 font-medium">Major</th>
              <th className="py-2 pr-4 font-medium">Deadline</th>
              <th className="py-2 pr-4 font-medium">Completed</th>
              <th className="py-2 font-medium">
                <span className="sr-only">Links</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {(modulsAPI ?? []).map((modul) => (
              <tr key={modul._id} className="border-b">
                <td className="py-3 pr-4 font-medium">{modul.title}</td>
                <td className="py-3 pr-4">{modul.major}</td>
                <td className="py-3 pr-4">
                  {modul.deadline ?? "—"}
                  {daysLeft(modul.deadline) < 0 && (
                    <span className="ml-2 text-sm text-red-600">closed</span>
                  )}
                </td>
                <td className="py-3 pr-4">
                  {counts.finishedByModul.get(modul._id) ?? 0} /{" "}
                  {counts.studentsByMajor.get(modul.majorId) ?? 0}
                </td>
                <td className="flex flex-wrap gap-4 py-3">
                  <Link
                    href={`/dashboard/${modul._id}`}
                    className="font-medium text-blue-800"
                  >
                    Results
                  </Link>
                  <Link
                    href={`/your-learning/modul/${modul.slug}/1`}
                    className="text-blue-800"
                  >
                    Preview
                  </Link>
                  <Link
                    href={`/your-learning/modul/${modul.slug}/conversations`}
                    className="text-blue-800"
                  >
                    Comments
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  )
}
