import { defineQuery } from "next-sanity"

export const SETTINGS_QUERY = defineQuery(`*[_type == "generalSettings"][0] {
  webTitle,
  logo { ..., asset-> { _id, url, metadata { lqip, dimensions } } },
  seo
}`)

/** Fetched for every page: feeds the header, the footer and metadata. */
export const BASE_QUERIES = {
  settingAPI: SETTINGS_QUERY,
}
