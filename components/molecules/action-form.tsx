"use client"

import { type ReactNode, useActionState } from "react"
import FormMessage from "@/components/atoms/form-message"
import SubmitButton from "@/components/atoms/submit-button"
import type { FormState } from "@/types"

/** A form bound to one server action, with its result message above it. */
const ActionForm = ({
  action,
  initial,
  submitLabel,
  children,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>
  initial?: FormState
  submitLabel: string
  children: ReactNode
}) => {
  const [state, formAction] = useActionState(action, initial)
  return (
    <form action={formAction}>
      <FormMessage state={state} />
      {children}
      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  )
}

export default ActionForm
