import type { Section } from "./utils/access"

type ContentBody = NonNullable<
  Extract<
    NonNullable<Section["blocks"]>[number],
    { _type: "contentBlock" }
  >["body"]
>

/** A sentence part on screen: text, or the n-th blank of the question. */
export type ViewSegment = { text: string } | { blank: number }

/** A line of the correct answer; `answer` parts are highlighted. */
export type SolutionLine = { text: string; answer?: boolean }[]

export type QuestionResult = {
  score: number
  /** The student's own answers, to show them again after a reload. */
  answers?: string[]
  /** Only in practice sections: assessments never reveal the answers. */
  solution?: SolutionLine[]
}

type QuestionBase = {
  key: string
  max: number
  result: QuestionResult | null
}

/** A question as sent to the browser: no correct answers in it. */
export type QuestionView = QuestionBase &
  (
    | { type: "dragAndDrop"; words: string[]; lines: ViewSegment[][] }
    | { type: "typedBlanks"; lines: ViewSegment[][] }
    | {
        type: "wordTable"
        label: string
        inputSide: "left" | "right"
        prompts: string[]
      }
    | { type: "numberOrder"; items: string[] }
    /** `lines` are shuffled; the answer gives their order, then the blanks. */
    | { type: "orderAndFill"; words: string[]; lines: ViewSegment[][] }
  )

export type BlockView =
  | { key: string; kind: "content"; body: ContentBody }
  | { key: string; kind: "youtube"; embedUrl: string }
  | { key: string; kind: "audio"; url: string }
  | { key: string; kind: "question"; question: QuestionView }
