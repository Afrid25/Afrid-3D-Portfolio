"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { FaArrowRightFromBracket, FaBars, FaXmark } from "react-icons/fa6"

import { ToastProvider } from "@/components/admin/Toaster"
import { signOut } from "@/lib/auth-client"
import { ADMIN_SECTIONS } from "@/lib/data/admin"

const NAV_ITEMS = [{ slug: "", title: "Dashboard" }, ...ADMIN_SECTIONS]

function hrefFor(slug) {
  return slug ? `/admin/${slug}` : "/admin"
}

function AdminNav({ pathname, onNavigate }) {
  return (
    <ul className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const href = hrefFor(item.slug)
        const isActive = pathname === href
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className="flex min-h-11 items-center rounded-lg px-3 text-sm text-muted hover:bg-raised hover:text-text aria-[current=page]:bg-accent/10 aria-[current=page]:text-accent"
            >
              {item.title}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function AccountBox({ admin, onSignOut, isSigningOut }) {
  return (
    <div className="border-t border-border pt-4">
      <p className="truncate text-sm font-semibold text-text">{admin.name}</p>
      <p className="truncate text-xs text-muted">{admin.email}</p>
      <button type="button" onClick={onSignOut} disabled={isSigningOut} className="btn-secondary mt-3 w-full">
        <FaArrowRightFromBracket aria-hidden="true" />
        {isSigningOut ? "Signing out..." : "Sign out"}
      </button>
    </div>
  )
}

// Desktop: fixed sidebar. Mobile: top bar + drawer (native <dialog>).
export default function AdminShell({ admin, children }) {
  const pathname = usePathname()
  const router = useRouter()
  const drawerRef = useRef(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const openDrawer = () => {
    drawerRef.current?.showModal()
    setIsDrawerOpen(true)
  }
  const closeDrawer = () => drawerRef.current?.close()

  const handleSignOut = async () => {
    setIsSigningOut(true)
    await signOut()
    router.replace("/admin/login")
    router.refresh()
  }

  const account = <AccountBox admin={admin} onSignOut={handleSignOut} isSigningOut={isSigningOut} />

  return (
    <ToastProvider>
    <div className="md:flex">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-surface p-4 md:flex">
        <Link href="/admin" className="brand flex min-h-11 items-center px-3">
          AFRID <span className="ml-2 text-xs font-semibold tracking-normal text-muted">Admin</span>
        </Link>
        <nav aria-label="Admin" className="mt-6 flex-1">
          <AdminNav pathname={pathname} />
        </nav>
        {account}
      </aside>

      <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between border-b border-border bg-surface px-4 md:hidden">
        <Link href="/admin" className="brand flex min-h-11 items-center">
          AFRID <span className="ml-2 text-xs font-semibold tracking-normal text-muted">Admin</span>
        </Link>
        <button
          type="button"
          onClick={openDrawer}
          aria-label="Open admin menu"
          aria-haspopup="dialog"
          aria-expanded={isDrawerOpen}
          aria-controls="admin-drawer"
          className="btn-secondary w-11 !px-0"
        >
          <FaBars aria-hidden="true" />
        </button>
      </header>

      <dialog
        ref={drawerRef}
        id="admin-drawer"
        aria-label="Admin menu"
        onClose={() => setIsDrawerOpen(false)}
        className="ml-0 mr-auto h-dvh max-h-none w-72 max-w-[85vw] border-r border-border bg-surface p-4 text-text backdrop:bg-bg/80"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between">
            <span className="brand px-3">AFRID</span>
            <button type="button" onClick={closeDrawer} aria-label="Close admin menu" className="btn-secondary w-11 !px-0">
              <FaXmark aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Admin" className="mt-6 flex-1">
            <AdminNav pathname={pathname} onNavigate={closeDrawer} />
          </nav>
          {account}
        </div>
      </dialog>

      <main id="main-content" className="min-w-0 flex-1 px-4 py-8 md:px-10 md:py-12">
        {children}
      </main>
    </div>
    </ToastProvider>
  )
}
