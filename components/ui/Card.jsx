export function Card({ className = "", children, ...props }) {
  return (
    <article data-slot="card" className={`rounded-2xl border border-border bg-surface p-6 text-text ${className}`} {...props}>
      {children}
    </article>
  )
}
