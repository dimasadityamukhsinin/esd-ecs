import { defineQuery } from "next-sanity"

/** The moduls of one major, numbered on the page in this order. */
export const MODUL_LIST_QUERY = defineQuery(`
  *[_type == "modul" && major._ref == $majorId] | order(deadline asc, _createdAt asc) {
    _id,
    title,
    "slug": slug.current,
    deadline,
    shortDescription,
    thumbnail { ..., asset-> { _id, url, metadata { lqip, dimensions } } },
    "assessmentKeys": sections[assessment == true].blocks[]._key
  }
`)
