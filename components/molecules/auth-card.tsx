import type { ReactNode } from "react"
import FormMessage from "@/components/atoms/form-message"
import SanityImage from "@/components/atoms/sanity-image"
import type { FormState, SettingData } from "@/types"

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
      <FormMessage state={state} />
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
