// components/dashboard/sidebar.tsx
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Trophy, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { dashboardNavItems } from "./nav-items"

type SidebarProps = {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname()

  const navContent = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b px-5">
        <Link
          href="/dashboard"
          onClick={onClose}
          className="flex items-center gap-2.5 font-semibold tracking-tight"
        >
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Trophy className="size-4" />
          </div>
          <span>Admin Deport</span>
        </Link>

        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="lg:hidden"
          aria-label="Cerrar menú"
        >
          <X className="size-5" />
        </Button>
      </div>

      {/* Navegación */}
      <nav className="flex-1 space-y-1 p-3">
        {dashboardNavItems.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href)

          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.title}</span>
            </Link>
          )
        })}
      </nav>

      {/* Pie del sidebar */}
      <div className="border-t p-4">
        <p className="text-xs text-muted-foreground">
          Panel deportivo v1.0
        </p>
      </div>
    </div>
  )

  return (
    <>
      {/* Sidebar fijo en escritorio */}
      <aside className="hidden w-64 shrink-0 border-r bg-card lg:block">
        {navContent}
      </aside>

      {/* Overlay + Drawer en móvil */}
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-card shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  )
}