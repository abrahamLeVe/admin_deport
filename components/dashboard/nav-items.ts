import {
  ClipboardList,
  Flag,
  LayoutDashboard,
  Settings,
  Timer,
  Users,
  type LucideIcon,
} from "lucide-react"

export type NavItem = {
  title: string
  href: string
  icon: LucideIcon
}

export const dashboardNavItems: NavItem[] = [
  { title: "Resumen", href: "/dashboard", icon: LayoutDashboard },
  { title: "Eventos", href: "/dashboard/events", icon: Flag },
  {
    title: "Inscripciones",
    href: "/dashboard/registrations",
    icon: ClipboardList,
  },
  { title: "Atletas", href: "/dashboard/athletes", icon: Users },
  { title: "Resultados", href: "/dashboard/results", icon: Timer },
  { title: "Configuración", href: "/dashboard/settings", icon: Settings },
]
