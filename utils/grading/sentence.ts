/**
 * A question sentence. In the Studio it is entered part by part, with the
 * parts that are blanks ticked "Answer" (like the old Strapi editor). Content
 * saved before that change is one string with the answers in [brackets]; both
 * read the same here. No imports: the Studio schema uses this file too.
 */
export type Sentence =
  | string
  | {
      parts?: { text?: string | null; answer?: boolean | null }[] | null
    }

export type Segment = { text: string } | { answer: string }

/** Parts are joined with a space, except before punctuation. */
const NO_SPACE_BEFORE = /^[,.;:!?)]/

/** "[Turn on] your sleep setting." → [{ answer: "Turn on" }, { text: " your sleep setting." }] */
const fromBrackets = (sentence: string): Segment[] =>
  sentence
    .split(/(\[[^\]]+\])/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("[") && part.endsWith("]")
        ? { answer: part.slice(1, -1).trim() }
        : { text: part },
    )

const fromParts = (parts: NonNullable<Exclude<Sentence, string>["parts"]>) => {
  const segments: Segment[] = []
  const addText = (text: string) => {
    const last = segments.at(-1)
    if (last && "text" in last) last.text += text
    else segments.push({ text })
  }
  parts.forEach((part, i) => {
    const text = (part.text ?? "").trim()
    if (!text) return
    if (i > 0 && !NO_SPACE_BEFORE.test(text)) addText(" ")
    if (part.answer) segments.push({ answer: text })
    else addText(text)
  })
  return segments
}

export const segmentsOf = (sentence: Sentence): Segment[] =>
  typeof sentence === "string"
    ? fromBrackets(sentence)
    : fromParts(sentence.parts ?? [])

/** The correct answers of some sentences, in reading order. */
export const answersOf = (sentences: Sentence[] | null = []) =>
  (sentences ?? []).flatMap((sentence) =>
    segmentsOf(sentence).flatMap((seg) =>
      "answer" in seg ? [seg.answer] : [],
    ),
  )

/** The sentence as plain text, answers filled in (for Studio previews). */
export const sentenceText = (sentence: Sentence) =>
  segmentsOf(sentence)
    .map((seg) => ("answer" in seg ? seg.answer : seg.text))
    .join("")
