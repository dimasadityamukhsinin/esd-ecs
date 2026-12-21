"use client"

import { useState, useTransition } from "react"
import { submitAnswer } from "../actions"
import type { QuestionResult, QuestionView, ViewSegment } from "../types"
import { Lines, Solution } from "./lines"
import { Bank, DropBlank, useWordBank } from "./word-bank"

type Setter = (index: number, value: string) => void

const blankCount = (lines: ViewSegment[][]) =>
  lines.flat().filter((seg) => "blank" in seg).length

/** How many answers a question takes, and their starting values. */
const initialAnswers = (q: QuestionView): string[] => {
  switch (q.type) {
    case "dragAndDrop":
    case "typedBlanks":
      return Array(blankCount(q.lines)).fill("")
    case "wordTable":
      return Array(q.prompts.length).fill("")
    case "numberOrder":
      return Array(q.items.length).fill("")
    case "orderAndFill":
      return [
        ...q.lines.map((_, i) => String(i)),
        ...Array(blankCount(q.lines)).fill(""),
      ]
  }
}

const inputClass =
  "mx-1 inline-block w-40 border-b-2 border-gray-400 bg-gray-50 px-2 disabled:text-gray-700"

const BlanksInput = ({
  q,
  answers,
  set,
  locked,
}: {
  q: Extract<QuestionView, { type: "dragAndDrop" | "typedBlanks" }>
  answers: string[]
  set: Setter
  locked: boolean
}) => {
  const bank = useWordBank(
    q.type === "dragAndDrop" ? q.words : [],
    answers,
    set,
  )
  if (q.type === "typedBlanks") {
    return (
      <Lines
        lines={q.lines}
        renderBlank={(b) => (
          <input
            aria-label={`Blank ${b + 1}`}
            value={answers[b]}
            disabled={locked}
            onChange={(e) => set(b, e.target.value)}
            className={inputClass}
          />
        )}
      />
    )
  }
  return (
    <>
      <Bank {...bank} disabled={locked} />
      <Lines
        lines={q.lines}
        renderBlank={(b) => (
          <DropBlank
            label={`Blank ${b + 1}`}
            value={answers[b]}
            disabled={locked}
            onPlace={(word) => bank.place(b, word)}
          />
        )}
      />
    </>
  )
}

const WordTableInput = ({
  q,
  answers,
  set,
  locked,
}: {
  q: Extract<QuestionView, { type: "wordTable" }>
  answers: string[]
  set: Setter
  locked: boolean
}) => (
  <table className="w-full border border-black">
    <tbody>
      {q.prompts.map((prompt, i) => {
        const input = (
          <td className="border border-black p-0">
            <input
              aria-label={`Answer for ${prompt}`}
              value={answers[i]}
              disabled={locked}
              onChange={(e) => set(i, e.target.value)}
              className="w-full px-3 py-1 outline-blue-800 disabled:bg-gray-50"
            />
          </td>
        )
        const text = <td className="border border-black px-3 py-1">{prompt}</td>
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: rows are fixed for the question
          <tr key={i}>
            {q.inputSide === "left" ? input : text}
            <td className="w-24 text-center">{q.label}</td>
            {q.inputSide === "left" ? text : input}
          </tr>
        )
      })}
    </tbody>
  </table>
)

const NumberOrderInput = ({
  q,
  answers,
  set,
  locked,
}: {
  q: Extract<QuestionView, { type: "numberOrder" }>
  answers: string[]
  set: Setter
  locked: boolean
}) => (
  <ul className="flex flex-col gap-3">
    {q.items.map((item, i) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: items are fixed for the question
      <li key={i} className="flex items-center gap-3">
        <input
          type="number"
          min={1}
          max={q.items.length}
          aria-label={`Position of ${item}`}
          value={answers[i]}
          disabled={locked}
          onChange={(e) => set(i, e.target.value)}
          className="w-16 border px-2 py-1 text-center disabled:bg-gray-50"
        />
        <span>{item}</span>
      </li>
    ))}
  </ul>
)

const OrderAndFillInput = ({
  q,
  answers,
  setAnswers,
  locked,
}: {
  q: Extract<QuestionView, { type: "orderAndFill" }>
  answers: string[]
  setAnswers: (next: string[]) => void
  locked: boolean
}) => {
  const count = q.lines.length
  const blanks = answers.slice(count)
  const setBlank: Setter = (b, value) => {
    const next = [...answers]
    next[count + b] = value
    setAnswers(next)
  }
  const bank = useWordBank(q.words, blanks, setBlank)
  const move = (slot: number, by: number) => {
    const next = [...answers]
    ;[next[slot], next[slot + by]] = [next[slot + by], next[slot]]
    setAnswers(next)
  }

  return (
    <>
      <Bank {...bank} disabled={locked} />
      <ol className="flex list-decimal flex-col gap-3 pl-6">
        {answers.slice(0, count).map((shown, slot) => (
          <li key={shown} className="leading-9">
            <div className="flex gap-3">
              <div className="flex flex-col">
                <button
                  type="button"
                  disabled={locked || slot === 0}
                  onClick={() => move(slot, -1)}
                  aria-label="Move up"
                  className="px-2 disabled:opacity-30"
                >
                  ▲
                </button>
                <button
                  type="button"
                  disabled={locked || slot === count - 1}
                  onClick={() => move(slot, 1)}
                  aria-label="Move down"
                  className="px-2 disabled:opacity-30"
                >
                  ▼
                </button>
              </div>
              <p className="rounded border bg-white px-3 py-1">
                {q.lines[Number(shown)].map((seg, j) =>
                  "blank" in seg ? (
                    <DropBlank
                      key={`b${seg.blank}`}
                      label={`Blank ${seg.blank + 1}`}
                      value={blanks[seg.blank]}
                      disabled={locked}
                      onPlace={(word) => bank.place(seg.blank, word)}
                    />
                  ) : (
                    // biome-ignore lint/suspicious/noArrayIndexKey: text parts of a fixed sentence
                    <span key={j}>{seg.text}</span>
                  ),
                )}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}

const formatScore = (score: number) =>
  Number.isInteger(score) ? score : score.toFixed(2)

interface QuestionBlockProps {
  slug: string
  question: QuestionView
  assessment: boolean
  preview: boolean
}

/** One question: inputs, Submit, then the score and (in practice) the answer. */
const QuestionBlock = ({
  slug,
  question,
  assessment,
  preview,
}: QuestionBlockProps) => {
  const [answers, setAnswers] = useState(
    () => question.result?.answers ?? initialAnswers(question),
  )
  const [result, setResult] = useState<QuestionResult | null>(question.result)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const locked = !!result || pending || preview

  const set: Setter = (i, value) =>
    setAnswers((prev) => prev.map((old, j) => (j === i ? value : old)))

  const submit = () => {
    const firstBlank =
      question.type === "orderAndFill" ? question.lines.length : 0
    const empty = answers.slice(firstBlank).some((a) => !a.trim())
    if (empty && !window.confirm("Some answers are empty. Submit anyway?"))
      return
    setError(null)
    startTransition(async () => {
      try {
        const res = await submitAnswer(slug, question.key, answers)
        if ("error" in res) setError(res.error)
        else setResult(res)
      } catch {
        setError(
          "Couldn't send the answer. Check your connection and try again.",
        )
      }
    })
  }

  return (
    <section
      aria-label="Question"
      className="w-full rounded-lg border bg-white p-5"
    >
      {question.type === "dragAndDrop" || question.type === "typedBlanks" ? (
        <BlanksInput q={question} answers={answers} set={set} locked={locked} />
      ) : question.type === "wordTable" ? (
        <WordTableInput
          q={question}
          answers={answers}
          set={set}
          locked={locked}
        />
      ) : question.type === "numberOrder" ? (
        <NumberOrderInput
          q={question}
          answers={answers}
          set={set}
          locked={locked}
        />
      ) : (
        <OrderAndFillInput
          q={question}
          answers={answers}
          setAnswers={setAnswers}
          locked={locked}
        />
      )}

      {result?.solution && <Solution lines={result.solution} />}

      <div className="mt-4 flex items-center justify-end gap-4">
        {error && (
          <p role="alert" className="text-red-600">
            {error}
          </p>
        )}
        {result ? (
          <span className="font-medium text-blue-800">
            Score {formatScore(result.score)} / {question.max}
            {assessment ? "" : " · practice, not counted"}
          </span>
        ) : preview ? (
          <span className="text-sm text-gray-500">
            Preview — answers aren't saved.
          </span>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={pending}
            className="rounded-md bg-blue-800 px-4 py-2 font-medium text-white disabled:opacity-60"
          >
            {pending ? "Checking…" : "Submit"}
          </button>
        )}
      </div>
    </section>
  )
}

export default QuestionBlock
