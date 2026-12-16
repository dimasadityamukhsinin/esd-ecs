"use client"

import { usePathname } from "next/navigation"
import { type ReactNode, Suspense } from "react"
import PageAnimatePresence from "@/components/organisms/HOC/page-animate-presence"
import Header from "@/components/organisms/header"
import { ContextWrapper } from "@/context/state"
import type { SessionUser, SettingData } from "@/types"

/** Full-screen pages with their own logo card instead of the header. */
const AUTH_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
]

interface WrapperProps {
  children: ReactNode
  settingAPI: SettingData | null
  user: SessionUser | null
}

const Wrapper = ({ children, settingAPI, user }: WrapperProps) => {
  const pathname = usePathname()

  // Sanity Studio brings its own shell.
  if (pathname.startsWith("/admin")) return children

  return (
    <ContextWrapper>
      {/* Keyboard users jump past the header straight to the page content. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-white focus:px-4 focus:py-2 focus:text-black"
      >
        Skip to content
      </a>
      {/* Outside Suspense and the presence so it never remounts on navigation. */}
      {!AUTH_ROUTES.includes(pathname) && (
        <Header settingAPI={settingAPI} user={user} />
      )}
      <Suspense fallback={null}>
        <PageAnimatePresence>{children}</PageAnimatePresence>
      </Suspense>
    </ContextWrapper>
  )
}

export default Wrapper
