import type { ReactNode } from "react"
import Link from "@/components/atoms/link"
import Layout from "@/components/templates/layout"
import type { SettingData } from "@/types"
import { cn } from "@/utils/cn"

const TABS = [
  { href: "/dashboard", label: "Results" },
  { href: "/dashboard/notifications", label: "Notifications" },
] as const

/** Lecturer pages: heading, tabs and the content. */
const DashboardShell = ({
  settingAPI,
  active,
  children,
}: {
  settingAPI: SettingData | null
  active: (typeof TABS)[number]["href"]
  children: ReactNode
}) => (
  <Layout settingData={settingAPI}>
    <div className="flex flex-col gap-8 py-8 lg:pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-medium">Dashboard</h1>
        <Link href="/admin" newTab className="font-medium text-blue-800">
          Edit content in the Studio ↗
        </Link>
      </div>
      <nav aria-label="Dashboard" className="flex gap-8 border-b">
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "-mb-px border-b-2 pb-2 font-medium",
              tab.href === active
                ? "border-blue-800 text-blue-800"
                : "border-transparent",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  </Layout>
)

export default DashboardShell
