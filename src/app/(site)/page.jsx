import CertificatesSection from "@/components/certificates/CertificatesSection"
import About from "@/components/home/About"
import Contact from "@/components/home/Contact"
import Hero from "@/components/home/Hero"
import Journey from "@/components/home/Journey"
import Overview from "@/components/home/Overview"
import Projects from "@/components/home/Projects"
import SelectedEdits from "@/components/home/SelectedEdits"
import Skills from "@/components/home/Skills"
import Testimonials from "@/components/home/Testimonials"
import {
  getCertificates,
  getJourney,
  getProjects,
  getSettings,
  getSkills,
  getTestimonials,
  getVideos,
  groupCertificates,
  pickHomepageProjects,
} from "@/lib/content/queries"
import { introThumbnail, withThumbnails } from "@/lib/content/thumbnails.server"

const MAX_EDITS = 4

// Pre-rendered from MongoDB; admin saves revalidate the cached data (lib/content/revalidate.js).
export default async function HomePage() {
  const [storedSettings, projects, skills, journey, certificates, testimonials, videos] = await Promise.all([
    getSettings(),
    getProjects(),
    getSkills(),
    getJourney(),
    getCertificates(),
    getTestimonials(),
    getVideos(),
  ])
  if (!storedSettings) throw new Error("Site settings are missing. Run `npm run seed`.")
  const settings = { ...storedSettings, introThumbnail: await introThumbnail(storedSettings) }
  const edits = settings.showVideoPage ? await withThumbnails(videos.slice(0, MAX_EDITS)) : []

  return (
    <>
      <div className="bg-bg">
        <Hero settings={settings} />
        <Overview capabilities={settings.capabilities} />
      </div>

      <main id="main-content">
        <Projects projects={pickHomepageProjects(projects)} />
        <SelectedEdits videos={edits} />
        <Journey items={journey} />
        <Skills skills={skills} />
        <About settings={settings} />
        <CertificatesSection groups={groupCertificates(certificates, settings.certificateCategories)} />
        <Testimonials items={testimonials} />
        <div className="relative z-0">
          <Contact socials={settings.socials} />
        </div>
      </main>
    </>
  )
}
