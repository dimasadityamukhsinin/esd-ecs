import type { CSSProperties, ReactNode } from "react"
import {
  type ObjectItemProps,
  type StringInputProps,
  useFormValue,
} from "sanity"

/**
 * Studio list items for a modul, laid out like the old LMS editor: sections
 * lettered A, B, C…, questions numbered within their section, and the
 * [answers] inside a sentence highlighted.
 */

const badge: CSSProperties = {
  flex: "none",
  minWidth: 28,
  padding: "2px 6px",
  borderRadius: 4,
  fontSize: 13,
  fontWeight: 600,
  textAlign: "center",
}

const WithBadge = ({
  label,
  tone,
  children,
}: {
  label: string
  tone: "section" | "question" | "none"
  children: ReactNode
}) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <span
      style={{
        ...badge,
        background:
          tone === "section"
            ? "#1e3a8a"
            : tone === "question"
              ? "#dbeafe"
              : "transparent",
        color: tone === "section" ? "#fff" : "#1e3a8a",
      }}
    >
      {label}
    </span>
    <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
  </div>
)

/** "A", "B", … "Z", then "AA", "AB", … */
const letter = (index: number): string =>
  index < 26
    ? String.fromCharCode(65 + index)
    : letter(Math.floor(index / 26) - 1) + letter(index % 26)

export const SectionItem = (props: ObjectItemProps) => (
  <WithBadge label={letter(props.index)} tone="section">
    {props.renderDefault(props)}
  </WithBadge>
)

const isQuestion = (block: unknown) =>
  typeof (block as { _type?: unknown })?._type === "string" &&
  (block as { _type: string })._type.endsWith("Question")

/**
 * A block of a section. Questions are numbered Q1, Q2… (material and media
 * are skipped in the count and get an empty badge, so the list lines up).
 */
export const BlockItem = (props: ObjectItemProps) => {
  const blocks = useFormValue(props.path.slice(0, -1))
  const number = Array.isArray(blocks)
    ? blocks.slice(0, props.index + 1).filter(isQuestion).length
    : props.index + 1
  return (
    <WithBadge
      label={isQuestion(props.value) ? `Q${number}` : ""}
      tone={isQuestion(props.value) ? "question" : "none"}
    >
      {props.renderDefault(props)}
    </WithBadge>
  )
}

/** The sentence field, plus a line showing which words are the answers. */
export const SentenceInput = (props: StringInputProps) => {
  const parts = (props.value ?? "").split(/(\[[^\]]+\])/).filter(Boolean)
  const hasAnswer = parts.some((part) => part.startsWith("["))
  return (
    <div style={{ display: "grid", gap: 6 }}>
      {props.renderDefault(props)}
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
        {hasAnswer ? (
          parts.map((part, i) =>
            part.startsWith("[") ? (
              <mark
                // biome-ignore lint/suspicious/noArrayIndexKey: parts of one string, rebuilt on every change
                key={i}
                style={{
                  background: "#bbf7d0",
                  color: "#14532d",
                  borderRadius: 3,
                  padding: "0 3px",
                  fontWeight: 600,
                }}
              >
                {part.slice(1, -1)}
              </mark>
            ) : (
              // biome-ignore lint/suspicious/noArrayIndexKey: parts of one string, rebuilt on every change
              <span key={i}>{part}</span>
            ),
          )
        ) : (
          <span style={{ color: "#b91c1c" }}>
            No answer yet: put the answer in [square brackets].
          </span>
        )}
      </p>
    </div>
  )
}
