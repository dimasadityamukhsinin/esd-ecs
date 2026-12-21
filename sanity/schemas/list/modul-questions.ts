import { defineArrayMember, defineField } from "sanity"
import { answersOf, sentenceText } from "../../../utils/grading/sentence"
import { BlockItem, NumberedItem } from "../../components/modul-items"

/**
 * Question blocks of a modul section, named and laid out like the old Strapi
 * editor the lecturer knows: a sentence is entered part by part, and the parts
 * ticked "Answer" become the blanks. Scores are worked out on the server from
 * these definitions, never in the browser.
 */

const pointField = (name = "point", title = "Point") =>
  defineField({
    name,
    title,
    type: "number",
    description: "Maximum score, split evenly over the answers.",
    validation: (Rule) => Rule.required().min(0),
  })

type Part = { text?: string; answer?: boolean }

const part = defineArrayMember({
  name: "part",
  title: "Part",
  type: "object",
  fields: [
    defineField({
      name: "text",
      title: "Content",
      type: "text",
      rows: 2,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "answer",
      title: "Answer",
      type: "boolean",
      description: "Ticked: this part is a blank the student has to fill in.",
      initialValue: false,
    }),
  ],
  preview: {
    select: { text: "text", answer: "answer" },
    prepare: ({ text, answer }: Part) => ({
      title: text,
      subtitle: answer ? "✓ Answer" : undefined,
    }),
  },
})

const sentence = defineArrayMember({
  name: "sentence",
  title: "Sentence",
  type: "object",
  components: { item: NumberedItem },
  fields: [
    defineField({
      name: "parts",
      title: "Parts",
      type: "array",
      description:
        'Enter the sentence part by part, in reading order, and tick "Answer" on the parts that are blanks. E.g. "First" (Answer) + ", the casings are taken off."',
      of: [part],
      validation: (Rule) =>
        Rule.required()
          .min(1)
          .custom((parts?: Part[]) =>
            parts?.some((p) => p.answer)
              ? true
              : 'Tick "Answer" on at least one part.',
          ),
    }),
  ],
  preview: {
    select: { parts: "parts" },
    prepare: ({ parts }: { parts?: Part[] }) => ({
      title: sentenceText({ parts }),
      subtitle: `Answer: ${answersOf([{ parts }]).join(", ") || "none"}`,
    }),
  },
})

const sentencesField = (title: string, description: string) =>
  defineField({
    name: "sentences",
    title,
    type: "array",
    description,
    of: [sentence],
    validation: (Rule) => Rule.required().min(1),
  })

const wordsField = defineField({
  name: "words",
  title: "Drag",
  type: "array",
  description:
    "The words students drag into the blanks. Extra words make it harder; the site shuffles them.",
  of: [{ type: "string" }],
  validation: (Rule) => Rule.required().min(1),
})

const points = (point?: number) =>
  point === undefined ? "no points set" : `${point} pts`

/** List preview: points and the answers, so they can be checked at a glance. */
const blanksPreview = (title: string) => ({
  select: { point: "point", sentences: "sentences" },
  prepare: ({
    point,
    sentences,
  }: {
    point?: number
    sentences?: { parts?: Part[] }[]
  }) => ({
    title,
    subtitle: `${points(point)} · Answers: ${answersOf(sentences).join(", ") || "none"}`,
  }),
})

export const blockItem = { item: BlockItem }

export const dragAndDropQuestion = defineArrayMember({
  name: "dragAndDropQuestion",
  title: "Drag and Drop",
  type: "object",
  components: blockItem,
  fields: [
    pointField(),
    wordsField,
    sentencesField(
      "Drop",
      "The sentences with blanks. Students drag the words from Drag into them.",
    ),
  ],
  preview: blanksPreview("Drag and Drop"),
})

export const typedBlanksQuestion = defineArrayMember({
  name: "typedBlanksQuestion",
  title: "Essay",
  type: "object",
  components: blockItem,
  fields: [
    pointField(),
    sentencesField(
      "Question",
      "The sentences with blanks. Students type the answer into each blank.",
    ),
  ],
  preview: blanksPreview("Essay"),
})

const wordTableFields = [
  pointField(),
  defineField({
    name: "label",
    title: "Verb",
    type: "string",
    description: 'Shown between the two columns, e.g. "+ ing".',
  }),
  defineField({
    name: "rows",
    title: "Question and Answer",
    type: "array",
    validation: (Rule) => Rule.required().min(1),
    of: [
      defineArrayMember({
        type: "object",
        name: "row",
        fields: [
          defineField({
            name: "prompt",
            title: "Question",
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
          select: { title: "prompt", answer: "answer" },
          prepare: ({
            title,
            answer,
          }: {
            title?: string
            answer?: string
          }) => ({
            title,
            subtitle: `Answer: ${answer ?? ""}`,
          }),
        },
      }),
    ],
  }),
]

const wordTablePreview = (title: string) => ({
  select: { point: "point", rows: "rows" },
  prepare: ({
    point,
    rows,
  }: {
    point?: number
    rows?: { prompt?: string; answer?: string }[]
  }) => ({
    title,
    subtitle: `${points(point)} · ${(rows ?? []).map((row) => `${row.prompt} → ${row.answer}`).join(", ")}`,
  }),
})

export const wordTableQuestion = defineArrayMember({
  name: "wordTableQuestion",
  title: "Fill in the blank - Left Answer",
  type: "object",
  description: "Students type the answer in the left column.",
  components: blockItem,
  fields: wordTableFields,
  preview: wordTablePreview("Fill in the blank - Left Answer"),
})

export const wordTableRightQuestion = defineArrayMember({
  name: "wordTableRightQuestion",
  title: "Fill in the blank - Right Answer",
  type: "object",
  description: "Students type the answer in the right column.",
  components: blockItem,
  fields: wordTableFields,
  preview: wordTablePreview("Fill in the blank - Right Answer"),
})

export const numberOrderQuestion = defineArrayMember({
  name: "numberOrderQuestion",
  title: "Arrange",
  type: "object",
  components: blockItem,
  fields: [
    pointField(),
    defineField({
      name: "items",
      title: "Arrange",
      type: "array",
      description:
        "Shown in this order; students type the Number (correct position) of each.",
      validation: (Rule) => Rule.required().min(2),
      of: [
        defineArrayMember({
          type: "object",
          name: "item",
          fields: [
            defineField({
              name: "position",
              title: "Number",
              type: "number",
              description: "The correct position of this step.",
              validation: (Rule) => Rule.required().integer().min(1),
            }),
            defineField({
              name: "text",
              title: "Content",
              type: "string",
              validation: (Rule) => Rule.required(),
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
  preview: {
    select: { point: "point", items: "items" },
    prepare: ({
      point,
      items,
    }: {
      point?: number
      items?: { text?: string; position?: number }[]
    }) => ({
      title: "Arrange",
      subtitle: `${points(point)} · Answer: ${[...(items ?? [])]
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map((step) => `${step.position}. ${step.text}`)
        .join("  ")}`,
    }),
  },
})

export const orderAndFillQuestion = defineArrayMember({
  name: "orderAndFillQuestion",
  title: "Stack with Drag and Drop",
  type: "object",
  components: blockItem,
  fields: [
    pointField("pointOrder", "Point Stack"),
    pointField("pointBlanks", "Point Drop"),
    wordsField,
    sentencesField(
      "Drop",
      "The sentences in the CORRECT order (1 first); the site shuffles them and students put them back in order, then fill the blanks.",
    ),
  ],
  preview: {
    select: { a: "pointOrder", b: "pointBlanks", sentences: "sentences" },
    prepare: ({
      a,
      b,
      sentences,
    }: {
      a?: number
      b?: number
      sentences?: { parts?: Part[] }[]
    }) => ({
      title: "Stack with Drag and Drop",
      subtitle: `${points((a ?? 0) + (b ?? 0))} · Answers: ${answersOf(sentences).join(", ") || "none"}`,
    }),
  },
})

/** In the order of the old Strapi "Add a component" menu. */
export const questionMembers = [
  numberOrderQuestion,
  dragAndDropQuestion,
  wordTableQuestion,
  wordTableRightQuestion,
  orderAndFillQuestion,
  typedBlanksQuestion,
]
