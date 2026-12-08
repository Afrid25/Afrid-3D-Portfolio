"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { FaCode, FaEnvelope, FaHouse, FaLayerGroup, FaVideo } from "react-icons/fa6"

import useActiveSection from "@/lib/hooks/useActiveSection"
import { mobileTabs, navLinks } from "@/lib/data/navigation"

const TAB_ICONS = {
  home: FaHouse,
  projects: FaLayerGroup,
  skills: FaCode,
  contact: FaEnvelope,
  video: FaVideo,
}

// Track every section, so no tab lights up while reading one that has no tab (e.g. Certificates).
const sectionIds = navLinks.map((link) => link.id)

function tabHref(tab) {
  return tab.href || `/#${tab.id}`
}

// App-style bottom navigation, only below 768px. Driven by mobileTabs in lib/data/navigation.js.
export default function MobileTabBar() {
  const pathname = usePathname()
  const isHome = pathname === "/"
  const activeSection = useActiveSection(sectionIds, isHome)

  const isActive = (tab) => (tab.href ? pathname.startsWith(tab.href) : activeSection === tab.id)

  return (
    <nav aria-label="Quick navigation" className="tab-bar md:hidden">
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${mobileTabs.length}, minmax(0, 1fr))` }}>
        {mobileTabs.map((tab) => {
          const Icon = TAB_ICONS[tab.icon] || FaHouse
          const active = isActive(tab)
          return (
            <li key={tab.id}>
              <Link
                href={tabHref(tab)}
                aria-current={active ? "location" : undefined}
                className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium text-muted aria-[current=location]:text-accent"
              >
                <Icon aria-hidden="true" className="text-lg" />
                {tab.title}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
