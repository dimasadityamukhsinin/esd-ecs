import type { ReactNode } from "react"
import Link from "@/components/atoms/link"
import SanityImage from "@/components/atoms/sanity-image"
import { cn } from "@/utils/cn"
import type { LearningTab, ModulCard as ModulCardData } from "../types"

const formatScore = (score = 0) =>
  Number.isInteger(score) ? score : score.toFixed(2)

/** One modul in the grid. Only open assignments link to the modul. */
const ModulCard = ({
  modul,
  tab,
}: {
  modul: ModulCardData
  tab: LearningTab
}) => {
  const badge = {
    assignment:
      modul.daysLeft === Number.POSITIVE_INFINITY
        ? null
        : modul.daysLeft === 0
          ? "Last day"
          : `${modul.daysLeft} day${modul.daysLeft === 1 ? "" : "s"} left`,
    missed: "Missed",
    completed: `${formatScore(modul.score)} / 100`,
  }[tab]

  const body: ReactNode = (
    <>
      <div className="relative h-52 w-full bg-gray-200">
        <SanityImage
          image={modul.thumbnail}
          alt={modul.title ?? ""}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        {badge && (
          <span
            className={cn(
              "absolute top-2 right-3 font-medium",
              tab === "missed" ? "text-red-300" : "text-white",
            )}
          >
            {badge}
          </span>
        )}
        <hr className="absolute bottom-3 left-1/2 w-11/12 -translate-x-1/2 border-white" />
      </div>
      <div className="flex grow flex-col justify-between gap-6 p-3">
        <div className="flex flex-col gap-3">
          <span className="font-medium text-gray-500">
            Module {modul.number}
          </span>
          <span className="text-lg font-medium">{modul.title}</span>
          <p className="text-sm font-medium text-gray-500">
            {modul.shortDescription}
          </p>
        </div>
        {tab === "assignment" && (
          <span className="bg-blue-800 px-3 py-2 text-center font-medium text-white">
            Go to Module
          </span>
        )}
      </div>
    </>
  )

  const className = "flex flex-col border bg-white"
  return tab === "assignment" ? (
    <Link
      href={`/your-learning/modul/${modul.slug}`}
      className={cn(className, "transition hover:shadow-md")}
    >
      {body}
    </Link>
  ) : (
    <div className={cn(className, "opacity-70")}>{body}</div>
  )
}

export default ModulCard
