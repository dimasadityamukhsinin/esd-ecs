import { GrNext, GrPrevious } from "react-icons/gr"
import Link from "@/components/atoms/link"
import RichText from "@/components/molecules/rich-text"
import type { SettingData } from "@/types"
import MarkComplete from "../components/mark-complete"
import ModulShell, { type SectionLink } from "../components/modul-shell"
import QuestionBlock from "../components/question-block"
import type { BlockView } from "../types"

/** One block of a section: text, video, audio or a question. */
const Block = ({
  block,
  slug,
  assessment,
  preview,
}: {
  block: BlockView
  slug: string
  assessment: boolean
  preview: boolean
}) => {
  switch (block.kind) {
    case "content":
      return <RichText value={block.body} className="flex flex-col gap-3" />
    case "youtube":
      return (
        <iframe
          src={block.embedUrl}
          title="YouTube video"
          allow="encrypted-media; picture-in-picture; fullscreen"
          loading="lazy"
          className="aspect-video w-full"
        />
      )
    case "audio":
      return (
        // biome-ignore lint/a11y/useMediaCaption: lecture audio from the CMS has no caption track
        <audio controls preload="none" src={block.url} className="w-full" />
      )
    case "question":
      return (
        <QuestionBlock
          slug={slug}
          question={block.question}
          assessment={assessment}
          preview={preview}
        />
      )
  }
}

interface SectionPageProps {
  settingAPI: SettingData | null
  slug: string
  title: string
  sections: SectionLink[]
  current: number
  assessment: boolean
  blocks: BlockView[]
  preview: boolean
}

const SectionPage = ({
  settingAPI,
  slug,
  title,
  sections,
  current,
  assessment,
  blocks,
  preview,
}: SectionPageProps) => {
  const section = sections[current - 1]
  const base = `/your-learning/modul/${slug}`

  return (
    <ModulShell
      settingAPI={settingAPI}
      slug={slug}
      title={title}
      sections={sections}
      current={current}
      active="assignment"
    >
      <article className="mx-auto flex w-full max-w-4xl grow flex-col gap-8 px-4 py-8 md:px-8">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold">
            {current}. {section.title}
          </h1>
          {section.description && <p>{section.description}</p>}
          {assessment && (
            <p className="w-fit bg-blue-50 px-2 py-1 text-sm font-medium text-blue-800">
              Assessment — these answers make up your score.
            </p>
          )}
        </header>
        {blocks.map((block) => (
          <Block
            key={block.key}
            block={block}
            slug={slug}
            assessment={assessment}
            preview={preview}
          />
        ))}
      </article>
      <div className="sticky bottom-0 z-10 grid grid-cols-3 items-center border-t-2 bg-gray-50 px-4 py-2.5">
        <div>
          {current > 1 && (
            <Link
              href={`${base}/${current - 1}`}
              className="flex items-center gap-1 text-sm font-medium text-blue-800 lg:text-base"
            >
              <GrPrevious size={16} aria-hidden />
              Previous
            </Link>
          )}
        </div>
        <div className="flex justify-center">
          <MarkComplete slug={slug} preview={preview} />
        </div>
        <div className="flex justify-end">
          {current < sections.length && (
            <Link
              href={`${base}/${current + 1}`}
              className="flex items-center gap-1 text-sm font-medium text-blue-800 lg:text-base"
            >
              Next
              <GrNext size={16} aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </ModulShell>
  )
}

export default SectionPage
