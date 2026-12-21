import type { CSSProperties, ReactNode } from "react"
import { type ObjectItemProps, useFormValue } from "sanity"

/**
 * Studio list items for a modul, laid out like the old Strapi LMS editor:
 * sections lettered A, B, C…, questions numbered Q1, Q2… within their
 * section, and the sentences of a question numbered 1, 2, 3…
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

/** A sentence of a question: numbered 1, 2, 3… (the order matters for Stack). */
export const NumberedItem = (props: ObjectItemProps) => (
  <WithBadge label={String(props.index + 1)} tone="question">
    {props.renderDefault(props)}
  </WithBadge>
)
