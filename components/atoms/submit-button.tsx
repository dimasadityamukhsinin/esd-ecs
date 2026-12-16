"use client"

import type { ReactNode } from "react"
import { useFormStatus } from "react-dom"

/** Primary form button; disabled while its form's action is running. */
const SubmitButton = ({ children }: { children: ReactNode }) => {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full cursor-pointer rounded-lg bg-blue-800 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:shadow-md disabled:opacity-60"
    >
      {pending ? "Please wait…" : children}
    </button>
  )
}

export default SubmitButton
