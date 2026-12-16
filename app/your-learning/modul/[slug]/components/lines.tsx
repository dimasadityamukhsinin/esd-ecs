import type { ReactNode } from "react"
import type { SolutionLine, ViewSegment } from "../types"

/** Sentences with their blanks rendered by the question type. */
export const Lines = ({
  lines,
  renderBlank,
  ordered = true,
}: {
  lines: ViewSegment[][]
  renderBlank: (blank: number) => ReactNode
  ordered?: boolean
}) => {
  const List = ordered ? "ol" : "ul"
  return (
    <List
      className={
        ordered
          ? "flex list-decimal flex-col gap-3 pl-6"
          : "flex flex-col gap-3"
      }
    >
      {lines.map((line, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: lines are fixed for the question; position is identity
        <li key={i} className="leading-9">
          {line.map((seg, j) =>
            "blank" in seg ? (
              <span key={`b${seg.blank}`}>{renderBlank(seg.blank)}</span>
            ) : (
              // biome-ignore lint/suspicious/noArrayIndexKey: text parts of a fixed sentence
              <span key={j}>{seg.text}</span>
            ),
          )}
        </li>
      ))}
    </List>
  )
}

/** "The correct answer" box shown after answering a practice question. */
export const Solution = ({ lines }: { lines: SolutionLine[] }) => (
  <div className="mt-6 flex flex-col gap-4 rounded-lg border-2 border-green-600 p-5">
    <span className="font-bold text-green-700">The correct answer:</span>
    <ol className="flex list-decimal flex-col gap-2 pl-6">
      {lines.map((line, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed solution lines
        <li key={i}>
          {line.map((part, j) =>
            part.answer ? (
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed parts of a line
              <strong key={j} className="text-green-700">
                {part.text}
              </strong>
            ) : (
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed parts of a line
              <span key={j}>{part.text}</span>
            ),
          )}
        </li>
      ))}
    </ol>
  </div>
)
