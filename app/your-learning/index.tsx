import Container from "@/components/atoms/container"
import Link from "@/components/atoms/link"
import Layout from "@/components/templates/layout"
import type { SettingData } from "@/types"
import { cn } from "@/utils/cn"
import ModulCard from "./components/modul-card"
import type { LearningTab, ModulCard as ModulCardData } from "./types"

const TABS = [
  { tab: "assignment", label: "Assignment", href: "/your-learning" },
  { tab: "missed", label: "Missed", href: "/your-learning/missed" },
  { tab: "completed", label: "Completed", href: "/your-learning/completed" },
] as const

const EMPTY: Record<LearningTab, string> = {
  assignment: "No open assignments right now.",
  missed: "You haven't missed any module.",
  completed: "You haven't completed a module yet.",
}

interface YourLearningPageProps {
  settingAPI: SettingData | null
  moduls: ModulCardData[]
  tab: LearningTab
}

const YourLearningPage = ({
  settingAPI,
  moduls,
  tab,
}: YourLearningPageProps) => (
  <Layout settingData={settingAPI} withoutPadding withoutMaxWidth>
    <h1 className="py-4 text-center text-3xl font-medium lg:py-8">
      Your Learning
    </h1>
    <div className="min-h-[60vh] border-t bg-gray-50">
      <Container innerClassName="pt-12 pb-16">
        <nav aria-label="Your Learning" className="flex gap-8 overflow-x-auto">
          {TABS.map((item) => (
            <Link
              key={item.tab}
              href={item.href}
              className={cn(
                "border-b pb-2 text-xl font-medium text-blue-800",
                item.tab === tab ? "border-blue-800" : "border-transparent",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {moduls.length ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {moduls.map((modul) => (
              <ModulCard key={modul._id} modul={modul} tab={tab} />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-gray-500">{EMPTY[tab]}</p>
        )}
      </Container>
    </div>
  </Layout>
)

export default YourLearningPage
