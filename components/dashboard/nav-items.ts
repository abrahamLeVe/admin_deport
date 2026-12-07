// components/dashboard/nav-items.ts
import {
  CalendarDays,
  LayoutDashboard,
  Settings,
  Shield,
  Trophy,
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
  { title: "Torneos", href: "/dashboard/tournaments", icon: Trophy },
  { title: "Equipos", href: "/dashboard/teams", icon: Shield },
  { title: "Partidos", href: "/dashboard/matches", icon: CalendarDays },
  { title: "Jugadores", href: "/dashboard/players", icon: Users },
  { title: "Configuración", href: "/dashboard/settings", icon: Settings },
]