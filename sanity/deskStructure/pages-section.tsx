import { BiFile, BiHome, BiInfoCircle } from "react-icons/bi"
import type { StructureBuilder } from "sanity/structure"

export const createPagesSection = (S: StructureBuilder) =>
  S.listItem()
    .title("Pages")
    .icon(() => <BiFile />)
    .child(
      S.list()
        .title("Pages")
        .items([
          S.listItem()
            .title("Home")
            .icon(() => <BiHome />)
            .child(S.document().schemaType("home").documentId("home")),
          S.listItem()
            .title("About")
            .icon(() => <BiInfoCircle />)
            .child(S.document().schemaType("about").documentId("about")),
        ]),
    )
