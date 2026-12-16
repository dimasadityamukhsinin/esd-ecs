import RichText from "@/components/molecules/rich-text"
import Layout from "@/components/templates/layout"
import type { ABOUT_PAGE_QUERY_RESULT } from "@/sanity.types"
import type { SettingData } from "@/types"

interface AboutPageProps {
  settingAPI: SettingData | null
  aboutAPI: ABOUT_PAGE_QUERY_RESULT
}

const AboutPage = ({ settingAPI, aboutAPI }: AboutPageProps) => {
  return (
    <Layout settingData={settingAPI}>
      <article className="mx-auto flex w-full max-w-lg flex-col py-16">
        <p className="text-lg font-medium">About {settingAPI?.webTitle}</p>
        <h1 className="text-4xl font-medium">Our Story</h1>
        <RichText value={aboutAPI?.body} className="mt-8 font-medium" />
      </article>
    </Layout>
  )
}

export default AboutPage
