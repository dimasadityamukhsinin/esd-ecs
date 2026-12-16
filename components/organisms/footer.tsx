import Container from "@/components/atoms/container"
import Link from "@/components/atoms/link"
import SanityImage from "@/components/atoms/sanity-image"
import type { SettingData } from "@/types"

interface FooterProps {
  settingData?: SettingData | null
}

const Footer = ({ settingData }: FooterProps) => {
  return (
    <footer className="w-full bg-[#3a343a]">
      <Container innerClassName="flex flex-col items-start justify-between gap-6 py-6 lg:flex-row lg:items-center">
        <Link href="/your-learning" className="text-xl font-medium text-white">
          Your Learning
        </Link>
        <div className="relative size-16">
          <SanityImage
            image={settingData?.logo}
            alt={settingData?.webTitle ?? ""}
            sizes="64px"
            fill
            className="object-contain"
          />
        </div>
      </Container>
    </footer>
  )
}

export default Footer
