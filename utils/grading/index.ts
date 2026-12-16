import type { Modul } from "@/sanity.types"

/**
 * Grading, done on the server only. Answers are stored as a flat string[]:
 * - blanks questions: one entry per [blank], in reading order
 * - word table: one entry per row
 * - number order: the typed position of each item, in the shown order
 * - order + fill: first the sentence index placed in each slot (0-based,
 *   as strings), then one entry per [blank] in the correct sentence order
 */

type Block = NonNullable<Modul["sections"][number]["blocks"]>[number]
export type Question = Extract<Block, { _type: `${string}Question` }>

export type Segment = { text: string } | { answer: string }

/** "[Turn on] your sleep setting." → [{ answer: "Turn on" }, { text: " your sleep setting." }] */
export const parseBlanks = (sentence: string): Segment[] =>
  sentence
    .split(/(\[[^\]]+\])/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("[") && part.endsWith("]")
        ? { answer: part.slice(1, -1).trim() }
        : { text: part },
    )

export const blanksOf = (sentences: string[] = []) =>
  sentences.flatMap((s) =>
    parseBlanks(s).flatMap((seg) => ("answer" in seg ? [seg.answer] : [])),
  )

const normalize = (value = "") =>
  value.trim().replace(/\s+/g, " ").toLowerCase()

const same = (a?: string, b?: string) => normalize(a) === normalize(b)

const share = (point: number | undefined, correct: boolean[]) =>
  correct.length
    ? ((point ?? 0) / correct.length) * correct.filter(Boolean).length
    : 0

const round = (n: number) => Math.round(n * 100) / 100

export const isQuestion = (block: Block): block is Question =>
  block._type.endsWith("Question")

export const grade = (question: Question, answers: string[]) => {
  switch (question._type) {
    case "dragAndDropQuestion":
    case "typedBlanksQuestion": {
      const correct = blanksOf(question.sentences).map((a, i) =>
        same(answers[i], a),
      )
      return { correct, score: round(share(question.point, correct)) }
    }
    case "wordTableQuestion": {
      const correct = (question.rows ?? []).map((row, i) =>
        same(answers[i], row.answer),
      )
      return { correct, score: round(share(question.point, correct)) }
    }
    case "numberOrderQuestion": {
      const correct = (question.items ?? []).map(
        (item, i) => Number(answers[i]) === item.position,
      )
      return { correct, score: round(share(question.point, correct)) }
    }
    case "orderAndFillQuestion": {
      const count = question.sentences?.length ?? 0
      const order = Array.from(
        { length: count },
        (_, slot) => answers[slot] === String(slot),
      )
      const blanks = blanksOf(question.sentences).map((a, i) =>
        same(answers[count + i], a),
      )
      return {
        correct: [...order, ...blanks],
        score: round(
          share(question.pointOrder, order) +
            share(question.pointBlanks, blanks),
        ),
      }
    }
  }
}

/** Highest score a question can give. */
export const maxScore = (question: Question) =>
  question._type === "orderAndFillQuestion"
    ? (question.pointOrder ?? 0) + (question.pointBlanks ?? 0)
    : (question.point ?? 0)
