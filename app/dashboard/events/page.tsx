import { deleteEventAction } from "@/app/dashboard/events/actions"
import { CreateEventForm } from "@/components/dashboard/events/create-event-form"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getEvents } from "@/db/queries/events"
import { DISCIPLINE_OPTIONS, STATUS_OPTIONS } from "@/db/schema/events-schema"
import { getS3PublicUrl } from "@/lib/s3"
import { ArrowRight, Calendar, Flag, MapPin, Trash2 } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

const disciplineMap = Object.fromEntries(
  DISCIPLINE_OPTIONS.map((item) => [item.value, item.label])
)
const statusMap = Object.fromEntries(
  STATUS_OPTIONS.map((item) => [item.value, item.label])
)

export default async function EventsPage() {
  const eventsList = await getEvents()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Eventos</h1>
        <p className="text-sm text-muted-foreground">
          Administra tus carreras, fondos, trails, duatlones, triatlones y
          caminatas.
        </p>
      </div>

      {/* Layout en 2 columnas: formulario compacto a la izquierda, lista a la derecha */}
      <div className="grid items-start gap-6 xl:grid-cols-[420px_1fr]">
        <CreateEventForm />

        <div className="space-y-3">
          <h2 className="text-base font-semibold">
            Eventos registrados ({eventsList.length})
          </h2>

          {eventsList.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Flag className="mb-2 size-8 text-muted-foreground" />
                <p className="text-sm font-medium">
                  Aún no hay eventos creados
                </p>
                <p className="text-xs text-muted-foreground">
                  Usa el formulario para registrar tu primera carrera.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {eventsList.map((event) => {
                const coverUrl = getS3PublicUrl(
                  event.bannerDesktopKey ?? event.coverSquareKey
                )

                return (
                  <Card key={event.id} className="overflow-hidden pt-0">
                    {coverUrl && (
                      <div className="relative aspect-video w-full bg-muted">
                        <Image
                          src={coverUrl}
                          alt={event.name}
                          loading="eager"
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <CardHeader className="flex flex-row items-start justify-between gap-2 pt-4">
                      <div className="space-y-1.5 ">
                        <CardTitle className="text-base leading-snug">
                          <Link
                            href={`/dashboard/events/${event.id}`}
                            className="hover:underline"
                          >
                            {event.name}
                          </Link>
                        </CardTitle>
                        <div className="flex flex-wrap gap-1.5">
                          <Badge>
                            {disciplineMap[event.discipline] ??
                              event.discipline}
                          </Badge>
                          <Badge
                            variant={
                              event.status === "published"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {statusMap[event.status] ?? event.status}
                          </Badge>
                        </div>
                      </div>

                      <form action={deleteEventAction}>
                        <input type="hidden" name="id" value={event.id} />
                        <Button
                          type="submit"
                          variant="ghost"
                          size="icon"
                          className="shrink-0 text-muted-foreground hover:text-destructive"
                          aria-label="Eliminar evento"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </form>
                    </CardHeader>

                    <CardContent className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="size-4 shrink-0" />
                        <span>
                          {new Intl.DateTimeFormat("es-PE", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          }).format(event.eventDate)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="size-4 shrink-0" />
                        <span>{event.location}</span>
                      </div>
                      {event.description && (
                        <p className="line-clamp-2 pt-1 text-sm">
                          {event.description}
                        </p>
                      )}
                      <div className="pt-2">
                        <Link
                          href={`/dashboard/events/${event.id}`}
                          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                        >
                          Gestionar distancias y galería
                          <ArrowRight className="size-3.5" />
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
