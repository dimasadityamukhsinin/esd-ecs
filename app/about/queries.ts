import { defineQuery } from "next-sanity"

export const ABOUT_PAGE_QUERY = defineQuery(`*[_type == "about"][0] { body }`)

export const ABOUT_METADATA_QUERY = defineQuery(
  `*[_type == "about"][0] { seo }`,
)
