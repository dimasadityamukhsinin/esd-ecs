import type { ReactNode } from "react"
import { BiConversation } from "react-icons/bi"
import { BsCheck2Square } from "react-icons/bs"
import Link from "@/components/atoms/link"
import Layout from "@/components/templates/layout"
import type { SettingData } from "@/types"
import { cn } from "@/utils/cn"

export type SectionLink = { title: string; description: string | null }

interface ModulShellProps {
  settingAPI: SettingData | null
  slug: string
  title: string
  sections: SectionLink[]
  /** 1-based section number; none on the conversations page. */
  current?: number
  active: "assignment" | "conversations"
  children: ReactNode
}

/** Modul tabs, the section list and the content column. */
const ModulShell = ({
  settingAPI,
  slug,
  title,
  sections,
  current,
  active,
  children,
}: ModulShellProps) => {
  const base = `/your-learning/modul/${slug}`
  const tab = (on: boolean) =>
    cn(
      "flex items-center gap-2 border-b-2 pb-1 font-medium",
      on ? "border-blue-800 text-blue-800" : "border-transparent",
    )

  return (
    <Layout settingData={settingAPI} withoutPadding withoutMaxWidth>
      <nav
        aria-label="Module"
        className="flex justify-center gap-8 border-b py-6"
      >
        <Link href={`${base}/1`} className={tab(active === "assignment")}>
          <BsCheck2Square size={20} aria-hidden />
          Assignment
        </Link>
        <Link
          href={`${base}/conversations`}
          className={tab(active === "conversations")}
        >
          <BiConversation size={20} aria-hidden />
          Conversations
        </Link>
      </nav>
      <div className="grid md:grid-cols-4">
        <nav
          aria-label="Sections"
          className="flex gap-6 overflow-x-auto border-b p-6 md:col-span-1 md:flex-col md:overflow-visible md:border-r md:border-b-0"
        >
          <p className="hidden font-medium text-gray-500 md:block">{title}</p>
          {sections.map((section, i) => (
            <Link
              // biome-ignore lint/suspicious/noArrayIndexKey: the section number is its URL
              key={i}
              href={`${base}/${i + 1}`}
              className={cn(
                "flex shrink-0 flex-col gap-1",
                current === i + 1 && "text-blue-800",
              )}
            >
              <span className="font-semibold">
                {i + 1}. {section.title}
              </span>
              {section.description && (
                <span className="hidden pl-4 text-sm md:block">
                  {section.description}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="flex min-h-screen flex-col md:col-span-3">
          {children}
        </div>
      </div>
    </Layout>
  )
}

export default ModulShell
