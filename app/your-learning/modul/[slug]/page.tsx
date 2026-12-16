import { redirect } from "next/navigation"

/** A modul opens on its first section. */
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  redirect(`/your-learning/modul/${slug}/1`)
}
