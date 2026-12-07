// app/dashboard/page.tsx
import { CalendarDays, Shield, Trophy, Users } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { verifySession } from "@/lib/session"

const stats = [
  { title: "Torneos activos", value: "0", icon: Trophy },
  { title: "Equipos inscritos", value: "0", icon: Shield },
  { title: "Partidos programados", value: "0", icon: CalendarDays },
  { title: "Jugadores registrados", value: "0", icon: Users },
]

export default async function DashboardPage() {
  const session = await verifySession()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Resumen general</h1>
        <p className="text-sm text-muted-foreground">
          Bienvenido de nuevo, {session.email}.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}