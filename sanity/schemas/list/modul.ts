import { BiBookOpen } from "react-icons/bi"
import { defineArrayMember, defineField, defineType } from "sanity"
import { createImageField } from "../shared/fields"
import { questionMembers } from "./modul-questions"

const contentBlock = defineArrayMember({
  name: "contentBlock",
  title: "Material",
  type: "object",
  fields: [
    defineField({
      name: "body",
      title: "Body",
      type: "modulContent",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: { prepare: () => ({ title: "Material" }) },
})

const youtubeBlock = defineArrayMember({
  name: "youtubeBlock",
  title: "YouTube video",
  type: "object",
  fields: [
    defineField({
      name: "url",
      title: "YouTube URL",
      type: "url",
      validation: (Rule) => Rule.required().uri({ scheme: ["https"] }),
    }),
  ],
  preview: { select: { title: "url" } },
})

const audioBlock = defineArrayMember({
  name: "audioBlock",
  title: "Audio",
  type: "object",
  fields: [
    defineField({
      name: "file",
      title: "Audio file",
      type: "file",
      options: { accept: "audio/*" },
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: { prepare: () => ({ title: "Audio" }) },
})

const section = defineArrayMember({
  name: "modulSection",
  title: "Section",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "assessment",
      title: "Assessment",
      type: "boolean",
      description:
        "On: answers count towards the modul score and the correct answers stay hidden. Off: practice — students see the correct answers after submitting.",
      initialValue: false,
    }),
    defineField({
      name: "blocks",
      title: "Content",
      type: "array",
      of: [contentBlock, youtubeBlock, audioBlock, ...questionMembers],
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "description",
      assessment: "assessment",
    },
    prepare: ({ title, subtitle, assessment }) => ({
      title: assessment ? `${title} (assessment)` : title,
      subtitle,
    }),
  },
})

export default defineType({
  name: "modul",
  title: "Modul",
  type: "document",
  icon: BiBookOpen,
  groups: [
    { name: "info", title: "Info", default: true },
    { name: "content", title: "Content" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "info",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "info",
      options: { source: "title" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "major",
      title: "Major",
      type: "reference",
      to: [{ type: "major" }],
      group: "info",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "deadline",
      title: "Assignment deadline",
      type: "date",
      description: "Students can't open the modul after this day.",
      group: "info",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "shortDescription",
      title: "Short description",
      type: "text",
      rows: 3,
      group: "info",
    }),
    createImageField({ name: "thumbnail", title: "Thumbnail", group: "info" }),
    defineField({
      name: "sections",
      title: "Sections",
      type: "array",
      group: "content",
      of: [section],
      validation: (Rule) => Rule.required().min(1),
    }),
  ],
  orderings: [
    {
      title: "Deadline",
      name: "deadline",
      by: [{ field: "deadline", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "major.name", media: "thumbnail" },
  },
})
