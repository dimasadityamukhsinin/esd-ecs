import ConfirmButton from "@/components/atoms/confirm-button"
import FormField from "@/components/atoms/form-field"
import ActionForm from "@/components/molecules/action-form"
import type { DASHBOARD_MAJORS_QUERY_RESULT } from "@/sanity.types"
import { deleteNotification, sendNotification } from "./actions"

type Student = { id: string; name: string; nim: string; majorId: string }
type Sent = {
  id: number
  content: string
  toAll: boolean
  createdAt: string
  recipients: number
}

const date = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(
    new Date(iso),
  )

interface NotificationsAdminProps {
  majors: DASHBOARD_MAJORS_QUERY_RESULT
  students: Student[]
  sent: Sent[]
}

/** Send a notification; list and delete the ones sent. */
const NotificationsAdmin = ({
  majors,
  students,
  sent,
}: NotificationsAdminProps) => (
  <div className="grid gap-12 lg:grid-cols-2">
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-medium">New notification</h2>
      <ActionForm action={sendNotification} submitLabel="Send">
        <FormField label="Message" name="content">
          <textarea
            id="content"
            name="content"
            required
            maxLength={2000}
            rows={4}
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Send to" name="target">
          <select
            id="target"
            name="target"
            defaultValue="all"
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          >
            <option value="all">Everyone</option>
            {majors.map((major) => (
              <option key={major._id} value={`major:${major._id}`}>
                All {major.name} students
              </option>
            ))}
            <option value="selected">Only the students ticked below</option>
          </select>
        </FormField>
        <details className="mb-5 rounded-lg border p-3">
          <summary className="cursor-pointer text-sm font-medium">
            Choose students ({students.length})
          </summary>
          {majors.map((major) => (
            <fieldset key={major._id} className="mt-3">
              <legend className="text-sm font-medium text-gray-500">
                {major.name}
              </legend>
              {students
                .filter((s) => s.majorId === major._id)
                .map((s) => (
                  <label key={s.id} className="flex items-center gap-2 py-0.5">
                    <input type="checkbox" name="userIds" value={s.id} />
                    {s.name}
                    <span className="text-sm text-gray-500">{s.nim}</span>
                  </label>
                ))}
            </fieldset>
          ))}
        </details>
      </ActionForm>
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-medium">Sent</h2>
      {!sent.length && <p className="text-gray-500">Nothing sent yet.</p>}
      <ul className="flex flex-col gap-6">
        {sent.map((n) => (
          <li key={n.id} className="flex flex-col gap-2 border-b pb-4">
            <p className="whitespace-pre-line">{n.content}</p>
            <div className="flex items-center justify-between gap-4 text-sm text-gray-500">
              <span>
                {date(n.createdAt)} ·{" "}
                {n.toAll
                  ? "everyone"
                  : `${n.recipients} student${n.recipients === 1 ? "" : "s"}`}
              </span>
              <form action={deleteNotification}>
                <input type="hidden" name="id" value={n.id} />
                <ConfirmButton message="Delete this notification for everyone?">
                  Delete
                </ConfirmButton>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </section>
  </div>
)

export default NotificationsAdmin
