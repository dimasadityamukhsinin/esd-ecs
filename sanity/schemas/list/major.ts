import { defineField, defineType } from "sanity"

/** Study program. Students pick one when registering and see its moduls. */
export default defineType({
  name: "major",
  title: "Major",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
  ],
})
