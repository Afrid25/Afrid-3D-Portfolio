import About from "@/components/home/About"
import CertificatesSection from "@/components/certificates/CertificatesSection"
import Contact from "@/components/home/Contact"
import Hero from "@/components/home/Hero"
import Journey from "@/components/home/Journey"
import Overview from "@/components/home/Overview"
import Projects from "@/components/home/Projects"
import Skills from "@/components/home/Skills"

export default function HomePage() {
  return (
    <>
      <div className="bg-primary">
        <Hero />
        <Overview />
      </div>

      <main id="main-content">
        <Projects />
        <Journey />
        <Skills />
        <About />
        <CertificatesSection />
        <div className="relative z-0">
          <Contact />
        </div>
      </main>
    </>
  )
}
