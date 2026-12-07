import Link from "next/link"

export const metadata = {
  title: "Page not found | MD Afrid Foisal Opu",
  robots: { index: false, follow: true },
}

// Shown for any URL that does not match a route
export default function NotFound() {
  return (
    <main id="main-content" className="portfolio-wrap flex min-h-[70vh] flex-col items-start justify-center pb-16 pt-32">
      <p className="eyebrow">404</p>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">Page not found.</h1>
      <p className="mt-4 max-w-xl leading-7 text-secondary">
        The page you’re looking for doesn’t exist or has moved.
      </p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/" className="action action-primary">Back to home</Link>
        <Link href="/#contact" className="action">Contact me</Link>
      </div>
    </main>
  )
}
