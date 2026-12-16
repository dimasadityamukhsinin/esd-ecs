import { defineQuery } from "next-sanity"

export const MAJORS_QUERY = defineQuery(
  `*[_type == "major"] | order(name asc) { _id, name }`,
)
