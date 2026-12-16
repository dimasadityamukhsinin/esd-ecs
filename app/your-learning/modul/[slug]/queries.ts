import { defineQuery } from "next-sanity"

export const MODUL_QUERY = defineQuery(`
  *[_type == "modul" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    deadline,
    "majorId": major._ref,
    sections[] {
      _key,
      title,
      description,
      assessment,
      blocks[] {
        ...,
        _type == "contentBlock" => {
          body[] {
            ...,
            _type == "image" => { ..., asset-> { _id, url, metadata { lqip, dimensions } } }
          }
        },
        _type == "audioBlock" => { "url": file.asset->url }
      }
    }
  }
`)

export const MODUL_METADATA_QUERY = defineQuery(`
  *[_type == "modul" && slug.current == $slug][0] { title }
`)
