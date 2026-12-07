// app/dashboard/layout.tsx
import type { ReactNode } from "react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { verifySession } from "@/lib/session"

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const session = await verifySession()

  return (
    <DashboardShell user={{ email: session.email, role: session.role }}>
      {children}
    </DashboardShell>
  )
}