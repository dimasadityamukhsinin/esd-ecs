"use client"

import { useState } from "react"
import { cn } from "@/utils/cn"

/**
 * Words dragged — or tapped, then a blank tapped — into blanks. A word can be
 * used as often as it appears in the list. Tapping a filled blank empties it.
 */
export const useWordBank = (
  words: string[],
  values: string[],
  setValue: (blank: number, value: string) => void,
) => {
  const [selected, setSelected] = useState<number | null>(null)

  const left = [...values]
  const available = words.flatMap((word, i) => {
    const used = left.indexOf(word)
    if (used === -1) return [{ word, i }]
    left[used] = "\u0000"
    return []
  })

  const place = (blank: number, word?: string) => {
    if (word !== undefined) setValue(blank, word)
    else if (selected !== null) setValue(blank, words[selected])
    else setValue(blank, "")
    setSelected(null)
  }

  return { available, selected, setSelected, place }
}

export const Bank = ({
  available,
  selected,
  setSelected,
  disabled,
}: Pick<
  ReturnType<typeof useWordBank>,
  "available" | "selected" | "setSelected"
> & {
  disabled: boolean
}) => (
  <div className="mb-6 flex min-h-12 flex-wrap gap-2 rounded border border-dashed p-3">
    {available.map(({ word, i }) => (
      <button
        key={i}
        type="button"
        draggable={!disabled}
        disabled={disabled}
        aria-pressed={selected === i}
        onClick={() => setSelected(selected === i ? null : i)}
        onDragStart={(e) => e.dataTransfer.setData("text/plain", word)}
        className={cn(
          "cursor-grab rounded border border-blue-800 px-3 py-1 font-medium text-blue-800",
          selected === i && "bg-blue-800 text-white",
        )}
      >
        {word}
      </button>
    ))}
    {!available.length && (
      <span className="text-sm text-gray-500">All words are placed.</span>
    )}
  </div>
)

export const DropBlank = ({
  value,
  onPlace,
  disabled,
  label,
}: {
  value: string
  onPlace: (word?: string) => void
  disabled: boolean
  label: string
}) => (
  <button
    type="button"
    disabled={disabled}
    aria-label={value ? `${label}: ${value}. Tap to empty` : `${label}: empty`}
    onClick={() => onPlace()}
    onDragOver={(e) => e.preventDefault()}
    onDrop={(e) => {
      e.preventDefault()
      onPlace(e.dataTransfer.getData("text/plain"))
    }}
    className={cn(
      "mx-1 inline-block min-w-24 border-b-2 border-gray-400 bg-gray-100 px-2 text-center font-medium",
      value && "border-blue-800 text-blue-800",
    )}
  >
    {value || " "}
  </button>
)
