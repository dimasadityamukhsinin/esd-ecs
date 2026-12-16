import { defineQuery } from "next-sanity"

export const DASHBOARD_MODULS_QUERY = defineQuery(`
  *[_type == "modul"] | order(major->name asc, deadline asc, _createdAt asc) {
    _id,
    title,
    "slug": slug.current,
    deadline,
    "majorId": major._ref,
    "major": major->name
  }
`)

export const DASHBOARD_MODUL_QUERY = defineQuery(`
  *[_type == "modul" && _id == $id][0] {
    _id,
    title,
    "slug": slug.current,
    deadline,
    "majorId": major._ref,
    "major": major->name,
    "assessmentKeys": sections[assessment == true].blocks[]._key
  }
`)

export const DASHBOARD_MAJORS_QUERY = defineQuery(`
  *[_type == "major"] | order(name asc) { _id, name }
`)
