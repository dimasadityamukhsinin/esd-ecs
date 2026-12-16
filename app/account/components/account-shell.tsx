import type { ReactNode } from "react"
import Link from "@/components/atoms/link"
import Layout from "@/components/templates/layout"
import type { SettingData } from "@/types"
import { cn } from "@/utils/cn"

const TABS = [
  { href: "/account", label: "Profile" },
  { href: "/account/email", label: "Email" },
  { href: "/account/password", label: "Password" },
] as const

/** "Your Account" heading and tabs around one account form. */
const AccountShell = ({
  settingAPI,
  active,
  children,
}: {
  settingAPI: SettingData | null
  active: (typeof TABS)[number]["href"]
  children: ReactNode
}) => (
  <Layout settingData={settingAPI}>
    <div className="mx-auto flex w-full max-w-md flex-col gap-10 py-8 lg:pb-16">
      <h1 className="text-center text-3xl font-medium">Your Account</h1>
      <nav aria-label="Account" className="flex justify-center gap-8">
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "border-b-2 pb-1 font-medium",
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

export default AccountShell
