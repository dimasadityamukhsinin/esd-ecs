import {
  blankCount,
  isQuestion,
  maxScore,
  type Question,
  type Sentence,
  segmentsOf,
} from "@/utils/grading"
import type {
  BlockView,
  QuestionResult,
  QuestionView,
  SolutionLine,
  ViewSegment,
} from "../types"
import type { Section } from "./access"

/** Small seeded PRNG so a student sees the same shuffle on every visit. */
const random = (seed: string) => {
  let h = 1779033703
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 3432918353)
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}

/** shown[slot] = original sentence index, never the correct order itself. */
export const shuffleOrder = (count: number, seed: string) => {
  const next = random(seed)
  const order = Array.from({ length: count }, (_, i) => i)
  for (let attempt = 0; attempt < 10; attempt++) {
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    if (count < 2 || order.some((value, i) => value !== i)) break
  }
  return order
}

/**
 * Word banks are shuffled too: editors often list the words in answer order,
 * which would give the answers away.
 */
const shuffled = <T>(items: T[], seed: string) =>
  shuffleOrder(items.length, seed).map((i) => items[i])

/** Sentences with each answer replaced by a numbered blank. */
const toLines = (sentences: Sentence[]) => {
  let blank = 0
  return sentences.map((sentence) =>
    segmentsOf(sentence).map(
      (seg): ViewSegment => ("answer" in seg ? { blank: blank++ } : seg),
    ),
  )
}

const filled = (sentence: Sentence): SolutionLine =>
  segmentsOf(sentence).map((seg) =>
    "answer" in seg ? { text: seg.answer, answer: true } : seg,
  )

export const solutionOf = (question: Question): SolutionLine[] => {
  switch (question._type) {
    case "dragAndDropQuestion":
    case "typedBlanksQuestion":
    case "orderAndFillQuestion":
      return (question.sentences ?? []).map(filled)
    case "wordTableQuestion":
    case "wordTableRightQuestion":
      return (question.rows ?? []).map((row) => {
        const answer = { text: row.answer ?? "", answer: true }
        const label = { text: ` ${question.label ?? ""} ` }
        const prompt = { text: row.prompt ?? "" }
        return sideOf(question) === "right"
          ? [prompt, label, answer]
          : [answer, label, prompt]
      })
    case "numberOrderQuestion":
      return [...(question.items ?? [])]
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map((item) => [
          { text: `${item.position}. `, answer: true },
          { text: item.text ?? "" },
        ])
  }
}

/**
 * Which column the student types in. Tables saved before the Left/Right
 * Answer types were split carry it in `inputSide` instead.
 */
const sideOf = (
  question: Extract<
    Question,
    { _type: "wordTableQuestion" | "wordTableRightQuestion" }
  >,
) =>
  question._type === "wordTableRightQuestion" ||
  (question as { inputSide?: string }).inputSide === "right"
    ? "right"
    : "left"

const toQuestionView = (
  question: Question,
  seed: string,
  result: QuestionResult | null,
): QuestionView => {
  const base = { key: question._key, max: maxScore(question), result }
  switch (question._type) {
    case "dragAndDropQuestion":
      return {
        ...base,
        type: "dragAndDrop",
        words: shuffled(question.words ?? [], `${seed}:words`),
        lines: toLines(question.sentences ?? []),
      }
    case "typedBlanksQuestion":
      return {
        ...base,
        type: "typedBlanks",
        lines: toLines(question.sentences ?? []),
      }
    case "wordTableQuestion":
    case "wordTableRightQuestion":
      return {
        ...base,
        type: "wordTable",
        label: question.label ?? "",
        inputSide: sideOf(question),
        prompts: (question.rows ?? []).map((row) => row.prompt ?? ""),
      }
    case "numberOrderQuestion":
      return {
        ...base,
        type: "numberOrder",
        items: (question.items ?? []).map((item) => item.text ?? ""),
      }
    case "orderAndFillQuestion": {
      const sentences = question.sentences ?? []
      const shown = shuffleOrder(sentences.length, seed)
      return {
        ...base,
        type: "orderAndFill",
        words: shuffled(question.words ?? [], `${seed}:words`),
        lines: toLines(shown.map((i) => sentences[i])),
      }
    }
  }
}

/**
 * Answers for orderAndFill arrive in screen terms: the shown index placed in
 * each slot, then the blanks line by line in shown order. Grading wants the
 * original index per slot and the blanks in the original sentence order.
 */
export const toGradingAnswers = (
  question: Question,
  answers: string[],
  seed: string,
) => {
  if (question._type !== "orderAndFillQuestion") return answers
  const sentences = question.sentences ?? []
  const shown = shuffleOrder(sentences.length, seed)
  const count = sentences.length
  const order = answers
    .slice(0, count)
    .map((value) => String(shown[Number(value)] ?? ""))

  const starts: number[] = []
  let offset = count
  for (const i of shown) {
    starts[i] = offset
    offset += blankCount(sentences[i])
  }
  const blanks = sentences.flatMap((sentence, i) =>
    answers.slice(starts[i], starts[i] + blankCount(sentence)),
  )
  return [...order, ...blanks]
}

/** "https://youtu.be/ID", "watch?v=ID" or "/embed/ID" → privacy-mode embed. */
const embedUrl = (url = "") => {
  const id = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1]
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
}

/** Everything a section page needs, minus the answers. */
export const toBlockViews = (
  section: Section,
  seedPrefix: string,
  results: Map<string, { score: number; answers: string[] }>,
): BlockView[] =>
  (section.blocks ?? []).flatMap((block): BlockView[] => {
    if (isQuestion(block)) {
      const saved = results.get(block._key)
      const result = saved
        ? {
            ...saved,
            solution: section.assessment ? undefined : solutionOf(block),
          }
        : null
      return [
        {
          key: block._key,
          kind: "question",
          question: toQuestionView(block, seedPrefix + block._key, result),
        },
      ]
    }
    switch (block._type) {
      case "contentBlock":
        return block.body
          ? [{ key: block._key, kind: "content", body: block.body }]
          : []
      case "youtubeBlock": {
        const url = embedUrl(block.url)
        return url ? [{ key: block._key, kind: "youtube", embedUrl: url }] : []
      }
      case "audioBlock":
        return block.url
          ? [{ key: block._key, kind: "audio", url: block.url }]
          : []
      default:
        return []
    }
  })
