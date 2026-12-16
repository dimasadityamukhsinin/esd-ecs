import type { SETTINGS_QUERY_RESULT } from "@/sanity.types"
import type { SanityImage } from "./sanity"

export interface SeoData {
  seo_description?: string
  seo_keywords?: string
  seo_image?: SanityImage
}

/** `generalSettings` — fetched on every page as `settingAPI`. */
export type SettingData = NonNullable<SETTINGS_QUERY_RESULT>

/** What the header needs to know about the signed-in user. */
export interface SessionUser {
  name: string
  role: string
  hasUnread: boolean
}

/** Result of a form server action, shown by `FormMessage`. */
export type FormState = { error?: string; success?: string } | undefined
