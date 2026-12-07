import { Card } from "@/components/ui/Card"

export default function Overview({ capabilities = [] }) {
  if (!capabilities.length) return null

  return (
    <section aria-label="Development capabilities" className="portfolio-wrap grid gap-4 pb-14 md:grid-cols-3">
      {capabilities.map(({ title, text }) => (
        <Card key={title}>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="mt-3 leading-7 text-muted">{text}</p>
        </Card>
      ))}
    </section>
  )
}
