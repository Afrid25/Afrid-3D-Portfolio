import { Card } from "@/components/ui/Card"
import { capabilities } from "@/lib/data/home"

export default function Overview() {
  return (
    <section aria-label="Development capabilities" className="portfolio-wrap grid gap-4 pb-14 md:grid-cols-3">
      {capabilities.map(([title, detail]) => (
        <Card key={title}>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="mt-3 leading-7 text-secondary">{detail}</p>
        </Card>
      ))}
    </section>
  )
}
