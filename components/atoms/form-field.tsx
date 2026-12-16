import type { InputHTMLAttributes, ReactNode } from "react"

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  name: string
  /** Replaces the <input>, e.g. a <select>; give it `id={name}`. */
  children?: ReactNode
}

/** Label + input in the style of the old login and account forms. */
const FormField = ({ label, name, children, ...input }: FormFieldProps) => (
  <div className="mb-5">
    <label
      htmlFor={name}
      className="block pb-1 text-sm font-semibold text-gray-600"
    >
      {label}
    </label>
    {children ?? (
      <input
        id={name}
        name={name}
        className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
        {...input}
      />
    )}
  </div>
)

export default FormField
