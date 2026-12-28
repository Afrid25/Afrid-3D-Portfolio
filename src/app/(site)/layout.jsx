import Script from "next/script"

import ChatLauncher from "@/components/chatbot/ChatLauncher"
import Footer from "@/components/footer/Footer"
import MobileTabBar from "@/components/navbar/MobileTabBar"
import Navbar from "@/components/navbar/Navbar"
import { getProjects, getSettings, getVideos } from "@/lib/content/queries"
import { introThumbnail } from "@/lib/content/thumbnails.server"
import { buildJsonLd, CLARITY_ID, toJsonLdHtml } from "@/lib/data/seo"

const clarityScript = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`

// Public site chrome. The admin area (src/app/admin) has its own shell and none of this.
export default async function SiteLayout({ children }) {
  const [settings, projects, videos] = await Promise.all([getSettings(), getProjects(), getVideos()])
  const showVideoTab = Boolean(settings?.showVideoPage) && videos.length > 0
  const jsonLd = buildJsonLd(settings, projects, { introThumbnail: await introThumbnail(settings) })

  return (
    <>
      {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdHtml(jsonLd) }} /> : null}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="site-shell relative z-0 bg-bg">
        <div aria-hidden="true" className="scroll-progress" />
        <Navbar resumeUrl={settings?.resumeUrl} showVideoPage={Boolean(settings?.showVideoPage)} />
        {children}
        <Footer settings={settings} />
        <ChatLauncher />
        <MobileTabBar showVideoTab={showVideoTab} />
      </div>

      <Script id="clarity-script" strategy="afterInteractive">
        {clarityScript}
      </Script>
    </>
  )
}
