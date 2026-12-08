import Reveal from "@/components/shared/Reveal"
import { styles } from "@/lib/styles"

export default function SectionHeading({ eyebrow, title, className = "", children }) {
  return (
    <Reveal className={className}>
      <p className={styles.sectionSubText}>{eyebrow}</p>
      <h2 className={styles.sectionHeadText}>{title}</h2>
      {children}
    </Reveal>
  )
}
