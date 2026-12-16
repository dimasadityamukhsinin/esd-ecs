"use client"

import type { ReactNode } from "react"

/** Submit button that asks first, e.g. before deleting. */
const ConfirmButton = ({
  message,
  children,
}: {
  message: string
  children: ReactNode
}) => (
  <button
    type="submit"
    onClick={(e) => {
      if (!window.confirm(message)) e.preventDefault()
    }}
    className="text-red-600"
  >
    {children}
  </button>
)

export default ConfirmButton
