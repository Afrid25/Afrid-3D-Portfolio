// Same container, spacing and anchor offset for every home section below the projects.
// isBand paints a full-width band in a slightly lighter navy.
export default function Section({ id, isBand = false, className = "", children }) {
  return (
    <section className={`section-space relative z-0 ${isBand ? "bg-band" : ""}`.trim()}>
      <div className={`portfolio-wrap ${className}`.trim()}>
        <span className="hash-span" id={id}>
          &nbsp;
        </span>

        {children}
      </div>
    </section>
  )
}
