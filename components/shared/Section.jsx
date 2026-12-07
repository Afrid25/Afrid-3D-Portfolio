import { styles } from "@/lib/styles"

// Same container, spacing and anchor offset for every home section that used SectionWrapper.
export default function Section({ id, className = "", children }) {
  return (
    <section className={`${styles.padding} relative z-0 mx-auto max-w-7xl scroll-mt-24 ${className}`.trim()}>
      <span className="hash-span" id={id}>
        &nbsp;
      </span>

      {children}
    </section>
  )
}
