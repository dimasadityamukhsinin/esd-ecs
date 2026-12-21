const MAX_INT = 2_147_483_647

/**
 * A numeric row id from a form field, or null. Rejects anything that isn't a
 * positive Postgres `integer`, which would otherwise make the query fail.
 */
export const formId = (formData: FormData, name: string) => {
  const id = Number(formData.get(name))
  return Number.isInteger(id) && id > 0 && id <= MAX_INT ? id : null
}
