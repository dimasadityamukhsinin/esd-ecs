import type { FormState } from "@/types"
import { cn } from "@/utils/cn"

/** Red or green banner for a form action's result. */
const FormMessage = ({ state }: { state: FormState }) =>
  state?.error || state?.success ? (
    <p
      role="alert"
      className={cn(
        "mb-4 rounded px-4 py-3 text-white",
        state.error ? "bg-red-500" : "bg-green-600",
      )}
    >
      {state.error ?? state.success}
    </p>
  ) : null

export default FormMessage
