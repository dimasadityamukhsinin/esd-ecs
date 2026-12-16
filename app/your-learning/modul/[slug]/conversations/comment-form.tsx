"use client"

import { useActionState, useEffect, useRef } from "react"
import SubmitButton from "@/components/atoms/submit-button"
import { type CommentState, postComment } from "./actions"

/** Comment or reply box; empties itself after posting. */
const CommentForm = ({
  slug,
  parentId,
  label,
}: {
  slug: string
  parentId?: number
  label: string
}) => {
  const [state, action] = useActionState<CommentState, FormData>(
    postComment.bind(null, slug),
    undefined,
  )
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (state?.ok) form.current?.reset()
  }, [state])

  return (
    <form ref={form} action={action} className="flex flex-col gap-3">
      {parentId && <input type="hidden" name="parentId" value={parentId} />}
      <textarea
        name="content"
        aria-label={label}
        placeholder={label}
        required
        maxLength={2000}
        rows={3}
        className="w-full border p-2"
      />
      {state?.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      <div className="w-32">
        <SubmitButton>Post</SubmitButton>
      </div>
    </form>
  )
}

export default CommentForm
