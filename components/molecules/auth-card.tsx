import type { ReactNode } from "react"
import SanityImage from "@/components/atoms/sanity-image"
import type { SettingData } from "@/types"
import { cn } from "@/utils/cn"

export type FormState = { error?: string; success?: string } | undefined

interface AuthCardProps {
  settingAPI: SettingData | null
  state: FormState
  children: ReactNode
  /** Links under the form (register, forgotten password…). */
  footer?: ReactNode
}

/** Logo, message and white card shared by login, register and password pages. */
const AuthCard = ({ settingAPI, state, children, footer }: AuthCardProps) => (
  <main
    id="main"
    tabIndex={-1}
    className="flex min-h-screen flex-col justify-center bg-gray-100 px-4 sm:py-12"
  >
    <div className="mx-auto w-full md:max-w-md">
      <div className="relative mb-6 h-32 w-full">
        <SanityImage
          image={settingAPI?.logo}
          alt={settingAPI?.webTitle ?? ""}
          sizes="128px"
          fill
          preload
          className="object-contain"
        />
      </div>
      {(state?.error || state?.success) && (
        <p
          role="alert"
          className={cn(
            "mb-4 rounded px-4 py-3 text-white",
            state.error ? "bg-red-500" : "bg-green-600",
          )}
        >
          {state.error ?? state.success}
        </p>
      )}
      <div className="w-full divide-y divide-gray-200 rounded-lg bg-white shadow">
        {children}
        {footer && (
          <div className="flex justify-between gap-4 px-5 py-4 text-sm text-gray-500">
            {footer}
          </div>
        )}
      </div>
    </div>
  </main>
)

export default AuthCard
