export const metadata = {
  title: { default: "Admin | Afrid Portfolio", template: "%s | Admin" },
  robots: { index: false, follow: false, nocache: true },
}

// Shared by /admin/login and the protected dashboard. No public site chrome here.
export default function AdminRootLayout({ children }) {
  return <div className="min-h-dvh bg-bg text-text">{children}</div>
}
