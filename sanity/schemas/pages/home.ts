import { defineArrayMember, defineField, defineType } from "sanity"
import { createImageField, createSeoField } from "../shared/fields"

const textColumn = defineArrayMember({
  type: "object",
  name: "textColumn",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "modulContent",
      validation: (Rule) => Rule.required(),
    }),
  ],
})

/** Singleton — mounted in deskStructure as S.document().documentId("home"). */
export default defineType({
  name: "home",
  title: "Home",
  type: "document",
  groups: [
    // SEO first (first tab + first field), as in every TOMO project.
    { name: "seo", title: "SEO", default: true },
    { name: "content", title: "Content" },
  ],
  fields: [
    createSeoField({ group: "seo" }),
    defineField({
      name: "headline",
      title: "Headline",
      type: "string",
      group: "content",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "tagline",
      title: "Tagline",
      type: "string",
      group: "content",
    }),
    defineField({
      name: "columns",
      title: "Two columns",
      type: "array",
      group: "content",
      of: [textColumn],
      validation: (Rule) => Rule.max(2),
    }),
    defineField({
      name: "feature",
      title: "Image + text",
      type: "object",
      group: "content",
      fields: [
        createImageField({ name: "image", title: "Image" }),
        defineField({
          name: "title",
          title: "Title",
          type: "string",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "body",
          title: "Body",
          type: "modulContent",
          validation: (Rule) => Rule.required(),
        }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: "Home" }),
  },
})
