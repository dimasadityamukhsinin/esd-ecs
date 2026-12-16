import Container from "@/components/atoms/container"
import SanityImage from "@/components/atoms/sanity-image"
import RichText from "@/components/molecules/rich-text"
import Layout from "@/components/templates/layout"
import type { HOME_PAGE_QUERY_RESULT } from "@/sanity.types"
import type { SettingData } from "@/types"

interface HomePageProps {
  settingAPI: SettingData | null
  homeAPI: HOME_PAGE_QUERY_RESULT
}

const HomePage = ({ settingAPI, homeAPI }: HomePageProps) => {
  return (
    <Layout settingData={settingAPI} withoutPadding withoutMaxWidth>
      <Container innerClassName="grid min-h-[70vh] items-center gap-10 py-16 md:grid-cols-2">
        <h1 className="max-w-2xl text-4xl leading-relaxed font-semibold text-blue-800 md:text-5xl">
          {homeAPI?.headline}
        </h1>
        <div className="relative h-72 w-full md:h-96">
          <SanityImage
            image={settingAPI?.logo}
            alt={settingAPI?.webTitle ?? ""}
            sizes="(min-width: 768px) 50vw, 100vw"
            fill
            preload
            className="object-contain"
          />
        </div>
      </Container>

      {homeAPI?.tagline && (
        <p className="w-full bg-blue-800 py-7 text-center text-4xl font-semibold text-white">
          {homeAPI.tagline}
        </p>
      )}

      {!!homeAPI?.columns?.length && (
        <Container innerClassName="grid gap-10 py-16 md:grid-cols-2">
          {homeAPI.columns.map((column) => (
            <section key={column._key} className="flex flex-col gap-10">
              <h2 className="w-fit border-b-2 border-blue-800 pb-1 text-lg font-semibold">
                {column.title}
              </h2>
              <RichText
                value={column.body}
                className="font-medium text-blue-800"
              />
            </section>
          ))}
        </Container>
      )}

      {homeAPI?.feature && (
        <div className="bg-blue-800">
          <Container innerClassName="grid gap-10 py-16 md:grid-cols-2">
            <div className="relative min-h-72">
              <SanityImage
                image={homeAPI.feature.image}
                sizes="(min-width: 768px) 50vw, 100vw"
                fill
                className="object-contain"
              />
            </div>
            <section className="flex flex-col gap-10">
              <h2 className="w-fit border-b-2 border-white pb-1 text-lg font-semibold text-white">
                {homeAPI.feature.title}
              </h2>
              <RichText
                value={homeAPI.feature.body}
                className="font-medium text-white"
              />
            </section>
          </Container>
        </div>
      )}
    </Layout>
  )
}

export default HomePage
