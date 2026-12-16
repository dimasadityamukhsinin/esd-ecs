import { defineField, defineType } from "sanity"
import { createSeoField } from "../shared/fields"

/** Singleton — mounted in deskStructure as S.document().documentId("about"). */
export default defineType({
  name: "about",
  title: "About",
  type: "document",
  groups: [
    { name: "seo", title: "SEO", default: true },
    { name: "content", title: "Content" },
  ],
  fields: [
    createSeoField({ group: "seo" }),
    defineField({
      name: "body",
      title: "Body",
      type: "modulContent",
      group: "content",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    prepare: () => ({ title: "About" }),
  },
})
