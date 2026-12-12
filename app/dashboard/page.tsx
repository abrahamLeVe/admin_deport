import { ClipboardList, Flag, Timer, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getEventsCount } from "@/db/queries/events";
import { verifySession } from "@/lib/session";

export default async function DashboardPage() {
  const [session, totalEvents] = await Promise.all([
    verifySession(),
    getEventsCount(),
  ]);

  const stats = [
    { title: "Eventos registrados", value: String(totalEvents), icon: Flag },
    { title: "Inscripciones", value: "0", icon: ClipboardList },
    { title: "Atletas", value: "0", icon: Users },
    { title: "Resultados cargados", value: "0", icon: Timer },
  ];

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
          const Icon = stat.icon;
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
          );
        })}
      </div>
    </div>
  );
}
