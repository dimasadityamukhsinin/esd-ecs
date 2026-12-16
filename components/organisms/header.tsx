"use client"

import { usePathname } from "next/navigation"
import { IoNotificationsOutline } from "react-icons/io5"
import Container from "@/components/atoms/container"
import Link from "@/components/atoms/link"
import SanityImage from "@/components/atoms/sanity-image"
import type { SessionUser, SettingData } from "@/types"
import { signOut } from "@/utils/auth/actions"

interface HeaderProps {
  settingAPI: SettingData | null
  user: SessionUser | null
}

const Header = ({ settingAPI, user }: HeaderProps) => {
  // The header never remounts, so key the menu on the path to close it after
  // navigating.
  const pathname = usePathname()
  const learningLink =
    user?.role === "lecturer"
      ? { href: "/dashboard", label: "Dashboard" }
      : { href: "/your-learning", label: "Your Learning" }

  return (
    <header className="relative z-20 w-full border-b">
      <Container innerClassName="flex items-center justify-between py-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="relative block size-12">
            <SanityImage
              image={settingAPI?.logo}
              alt={settingAPI?.webTitle ?? "Home"}
              sizes="48px"
              fill
              className="object-contain"
            />
          </Link>
          {user && (
            <Link
              href={learningLink.href}
              className="hidden text-xl font-medium text-blue-800 md:block"
            >
              {learningLink.label}
            </Link>
          )}
        </div>
        <nav aria-label="Account" className="flex items-center gap-5">
          {user ? (
            <>
              <Link href="/notifications" className="relative">
                <IoNotificationsOutline size={23} aria-label="Notifications" />
                {user.hasUnread && (
                  <span className="absolute top-0 -right-1 size-2 rounded-full bg-red-500">
                    <span className="sr-only">Unread notifications</span>
                  </span>
                )}
              </Link>
              <details key={pathname} className="relative">
                <summary
                  aria-label="Account menu"
                  className="flex size-10 cursor-pointer list-none items-center justify-center bg-blue-800 font-medium text-white [&::-webkit-details-marker]:hidden"
                >
                  {user.name.charAt(0).toUpperCase()}
                </summary>
                <div className="absolute top-12 right-0 flex w-36 flex-col items-center gap-3 border bg-white p-6 text-sm shadow-[0_1px_5px_1px_rgb(0_0_0_/_5%)]">
                  <Link href="/account" className="font-medium text-blue-800">
                    Account
                  </Link>
                  <form action={signOut}>
                    <button
                      type="submit"
                      className="cursor-pointer font-medium text-blue-800"
                    >
                      Sign out
                    </button>
                  </form>
                </div>
              </details>
            </>
          ) : (
            <Link
              href="/login"
              className="bg-blue-800 px-3 py-2 font-medium text-white"
            >
              Login
            </Link>
          )}
        </nav>
      </Container>
      {user && (
        <Container outerClassName="border-t md:hidden" innerClassName="py-4">
          <Link
            href={learningLink.href}
            className="text-xl font-medium text-blue-800"
          >
            {learningLink.label}
          </Link>
        </Container>
      )}
    </header>
  )
}

export default Header
