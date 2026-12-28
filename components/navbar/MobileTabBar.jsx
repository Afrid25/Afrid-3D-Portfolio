"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { FaAward, FaCode, FaEnvelope, FaHouse, FaLayerGroup, FaVideo } from "react-icons/fa6"

import useActiveSection from "@/lib/hooks/useActiveSection"
import { EDITS_SECTION_ID, getMobileTabs, trackedSectionIds } from "@/lib/data/navigation"

const TAB_ICONS = {
  home: FaHouse,
  projects: FaLayerGroup,
  certificates: FaAward,
  skills: FaCode,
  contact: FaEnvelope,
  video: FaVideo,
}

function tabHref(tab) {
  return tab.href || `/#${tab.id}`
}

// App-style bottom navigation, only below 768px, and the only navigation on phones.
// Tabs come from getMobileTabs (lib/data/navigation.js): Video replaces Skills while the video page is live.
export default function MobileTabBar({ showVideoTab = false }) {
  const pathname = usePathname()
  const tabs = getMobileTabs(showVideoTab)
  const isHome = pathname === "/"
  // Every section is tracked, so no tab lights up while reading one that has no tab (e.g. Journey).
  const activeSection = useActiveSection(trackedSectionIds, isHome)

  const isActive = (tab) => (tab.href ? pathname.startsWith(tab.href) || activeSection === EDITS_SECTION_ID : activeSection === tab.id)

  return (
    <nav aria-label="Quick navigation" className="tab-bar md:hidden">
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        {tabs.map((tab) => {
          const Icon = TAB_ICONS[tab.icon] || FaHouse
          const active = isActive(tab)
          return (
            <li key={tab.id}>
              <Link
                href={tabHref(tab)}
                aria-current={active ? "location" : undefined}
                className="flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 px-0.5 text-[11px] font-medium text-muted aria-[current=location]:text-accent"
              >
                <Icon aria-hidden="true" className="text-lg" />
                <span className="max-w-full truncate">{tab.title}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
