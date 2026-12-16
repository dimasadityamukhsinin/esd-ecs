import { defineField, defineType } from "sanity"
import {
  createImageField,
  createSeoField,
  linkArrayMember,
} from "../shared/fields"

export default defineType({
  name: "generalSettings",
  title: "General",
  type: "document",
  initialValue: () => ({ webTitle: "ESD in ECS" }),
  fields: [
    defineField({
      name: "webTitle",
      title: "Website Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    createImageField({ name: "logo", title: "Logo", hotspot: false }),
    defineField({
      name: "menu",
      title: "Menu",
      description: "Header navigation.",
      type: "array",
      of: [linkArrayMember],
    }),
    createSeoField({
      title: "Default SEO",
      required: true,
    }),
  ],
  preview: {
    prepare: () => ({ title: "General" }),
  },
})
