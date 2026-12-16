import { defineArrayMember, defineField, defineType } from "sanity"
import {
  DECORATORS,
  emailAnnotation,
  linkAnnotation,
  phoneAnnotation,
} from "./annotations"

/**
 * Learning material inside a modul: headings, lists, highlighted words
 * (the blue "Instruction" text) and simple tables of words.
 */
export default defineType({
  title: "Modul Content",
  name: "modulContent",
  type: "array",
  of: [
    defineArrayMember({
      title: "Block",
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Heading", value: "h3" },
      ],
      lists: [
        { title: "Bullet", value: "bullet" },
        { title: "Numbered", value: "number" },
      ],
      marks: {
        decorators: [
          ...DECORATORS,
          { title: "Subscript", value: "sub" },
          { title: "Highlight", value: "highlight" },
        ],
        annotations: [emailAnnotation, linkAnnotation, phoneAnnotation],
      },
    }),
    defineArrayMember({
      title: "Table",
      name: "table",
      type: "object",
      fields: [
        defineField({
          name: "headerRow",
          title: "First row is a header",
          type: "boolean",
          initialValue: false,
        }),
        defineField({
          name: "rows",
          title: "Rows",
          type: "array",
          validation: (Rule) => Rule.required().min(1),
          of: [
            defineArrayMember({
              type: "object",
              name: "row",
              fields: [
                defineField({
                  name: "cells",
                  title: "Cells",
                  type: "array",
                  of: [{ type: "string" }],
                }),
              ],
              preview: {
                select: { cells: "cells" },
                prepare: ({ cells }) => ({
                  title: (cells as string[] | undefined)?.join(" | "),
                }),
              },
            }),
          ],
        }),
      ],
      preview: {
        select: { rows: "rows" },
        prepare: ({ rows }) => ({
          title: `Table (${(rows as unknown[] | undefined)?.length ?? 0} rows)`,
        }),
      },
    }),
  ],
})
