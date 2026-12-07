import Link from "next/link"

export const metadata = {
  title: "Video Editing | MD Afrid Foisal Opu",
  description: "Video editing work by MD Afrid Foisal Opu. Coming soon.",
  alternates: { canonical: "/video" },
  robots: { index: false, follow: true },
}

export default function VideoPage() {
  return (
    <main id="main-content" className="portfolio-wrap flex min-h-[70vh] flex-col items-start justify-center pb-16 pt-32">
      <p className="eyebrow">Video editing</p>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">Coming soon.</h1>
      <p className="mt-4 max-w-xl leading-7 text-secondary">
        I’m putting together a showcase of my edits and Shorts. Check back soon.
      </p>
      <Link href="/#projects" className="action action-primary mt-8">
        See my web projects
      </Link>
    </main>
  )
}
