"use client"

import { useTransition } from "react"
import { BsCheck2 } from "react-icons/bs"
import { markComplete } from "../actions"

/** Closes the modul after a confirmation, as on the old site. */
const MarkComplete = ({
  slug,
  preview,
}: {
  slug: string
  preview: boolean
}) => {
  const [pending, startTransition] = useTransition()
  const confirmAndFinish = () => {
    if (
      !window.confirm(
        "Have you finished your assignment? You can't change your answers after this.",
      )
    )
      return
    startTransition(() => markComplete(slug))
  }
  return (
    <button
      type="button"
      onClick={confirmAndFinish}
      disabled={pending || preview}
      title={preview ? "Students only" : undefined}
      className="flex items-center gap-1 bg-blue-800 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60 lg:text-base"
    >
      <BsCheck2 size={22} aria-hidden />
      {pending ? "Saving…" : "Mark as complete"}
    </button>
  )
}

export default MarkComplete
