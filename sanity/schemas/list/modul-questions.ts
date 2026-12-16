import { defineArrayMember, defineField } from "sanity"

/**
 * Question blocks of a modul section. Answers are written inline with square
 * brackets, e.g. "[Turn on] your sleep setting." — the bracketed text is the
 * blank and its correct answer. Scores are worked out on the server from
 * these definitions, never in the browser.
 */

const BLANK = /\[[^\]]+\]/

const pointField = (name = "point", title = "Point") =>
  defineField({
    name,
    title,
    type: "number",
    description: "Maximum score, split evenly over the answers.",
    validation: (Rule) => Rule.required().min(0),
  })

const sentencesField = (description: string) =>
  defineField({
    name: "sentences",
    title: "Sentences",
    type: "array",
    description,
    of: [{ type: "string" }],
    validation: (Rule) =>
      Rule.required()
        .min(1)
        .custom((sentences?: string[]) =>
          sentences?.every((sentence) => BLANK.test(sentence))
            ? true
            : "Every sentence needs at least one [answer] in square brackets.",
        ),
  })

const wordsField = defineField({
  name: "words",
  title: "Word bank",
  type: "array",
  description:
    "Words the student drags into the blanks. Extra words make it harder.",
  of: [{ type: "string" }],
  validation: (Rule) => Rule.required().min(1),
})

const preview = (title: string) => ({
  select: { point: "point" },
  prepare: ({ point }: { point?: number }) => ({
    title,
    subtitle: point === undefined ? undefined : `${point} points`,
  }),
})

export const dragAndDropQuestion = defineArrayMember({
  name: "dragAndDropQuestion",
  title: "Drag and drop",
  type: "object",
  fields: [
    pointField(),
    wordsField,
    sentencesField(
      'One sentence per row, the answer in brackets: "[Turn on] your sleep setting."',
    ),
  ],
  preview: preview("Drag and drop"),
})

export const typedBlanksQuestion = defineArrayMember({
  name: "typedBlanksQuestion",
  title: "Fill in the blanks (typed)",
  type: "object",
  fields: [
    pointField(),
    sentencesField(
      "One sentence per row, the answer in brackets: \"The word 'it' refers to [computer science]\".",
    ),
  ],
  preview: preview("Fill in the blanks (typed)"),
})

export const wordTableQuestion = defineArrayMember({
  name: "wordTableQuestion",
  title: "Word table",
  type: "object",
  fields: [
    pointField(),
    defineField({
      name: "label",
      title: "Middle label",
      type: "string",
      description: 'Shown between the two columns, e.g. "+ ing".',
    }),
    defineField({
      name: "inputSide",
      title: "Student types in",
      type: "string",
      options: {
        list: [
          { title: "Left column", value: "left" },
          { title: "Right column", value: "right" },
        ],
        layout: "radio",
      },
      initialValue: "left",
      validation: (Rule) => Rule.required(),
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
              name: "prompt",
              title: "Shown word",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "answer",
              title: "Answer",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: { title: "prompt", subtitle: "answer" },
          },
        }),
      ],
    }),
  ],
  preview: preview("Word table"),
})

export const numberOrderQuestion = defineArrayMember({
  name: "numberOrderQuestion",
  title: "Number the steps",
  type: "object",
  fields: [
    pointField(),
    defineField({
      name: "items",
      title: "Items",
      type: "array",
      description:
        "Shown in this order; the student types each item's position.",
      validation: (Rule) => Rule.required().min(2),
      of: [
        defineArrayMember({
          type: "object",
          name: "item",
          fields: [
            defineField({
              name: "text",
              title: "Text",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "position",
              title: "Correct position",
              type: "number",
              validation: (Rule) => Rule.required().integer().min(1),
            }),
          ],
          preview: {
            select: { title: "text", position: "position" },
            prepare: ({ title, position }) => ({
              title: `${position}. ${title}`,
            }),
          },
        }),
      ],
    }),
  ],
  preview: preview("Number the steps"),
})

export const orderAndFillQuestion = defineArrayMember({
  name: "orderAndFillQuestion",
  title: "Order the sentences + drag and drop",
  type: "object",
  fields: [
    pointField("pointOrder", "Point for the order"),
    pointField("pointBlanks", "Point for the blanks"),
    wordsField,
    sentencesField(
      'In the CORRECT order — the site shuffles them. Answer in brackets: "[First], the casings are taken off."',
    ),
  ],
  preview: {
    select: { a: "pointOrder", b: "pointBlanks" },
    prepare: ({ a, b }) => ({
      title: "Order the sentences + drag and drop",
      subtitle: `${(a ?? 0) + (b ?? 0)} points`,
    }),
  },
})

export const questionMembers = [
  dragAndDropQuestion,
  typedBlanksQuestion,
  wordTableQuestion,
  numberOrderQuestion,
  orderAndFillQuestion,
]
