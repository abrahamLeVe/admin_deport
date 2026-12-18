// app/dashboard/events/[id]/page.tsx
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Mountain,
  Route,
  Sparkles,
  Tags,
  Trash2,
  Users,
} from "lucide-react"

import {
  deleteCategoryAction,
  deleteDistanceAction,
  seedDefaultCategoriesAction,
} from "@/app/dashboard/events/[id]/actions"
import { CreateCategoryForm } from "@/components/dashboard/events/create-category-form"
import { CreateDistanceForm } from "@/components/dashboard/events/create-distance-form"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  getEventById,
  getEventCategories,
  getEventDistances,
} from "@/db/queries/events"
import {
  CATEGORY_GENDER_OPTIONS,
  DISCIPLINE_OPTIONS,
  STATUS_OPTIONS,
} from "@/db/schema/events-schema"
import { getS3PublicUrl } from "@/lib/s3"

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const disciplineMap = Object.fromEntries(
  DISCIPLINE_OPTIONS.map((item) => [item.value, item.label])
)

const statusMap = Object.fromEntries(
  STATUS_OPTIONS.map((item) => [item.value, item.label])
)

const genderMap = Object.fromEntries(
  CATEGORY_GENDER_OPTIONS.map((item) => [item.value, item.label])
)

function formatAgeRange(minAge: number | null, maxAge: number | null) {
  if (minAge !== null && maxAge !== null) return `${minAge} – ${maxAge} años`
  if (minAge !== null) return `${minAge}+ años`
  if (maxAge !== null) return `Hasta ${maxAge} años`
  return "Todas las edades"
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  if (!UUID_REGEX.test(id)) {
    notFound()
  }

  const event = await getEventById(id)
  if (!event) {
    notFound()
  }

  const [distances, categories] = await Promise.all([
    getEventDistances(event.id),
    getEventCategories(event.id),
  ])

  const distanceNameMap = Object.fromEntries(
    distances.map((d) => [d.id, d.name])
  )

  const coverUrl = getS3PublicUrl(
    event.bannerDesktopKey ?? event.coverSquareKey
  )

  return (
    <div className="space-y-8">
      {/* Navegación superior */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/events"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Volver a eventos
        </Link>
      </div>

      {/* Cabecera compacta con portada 16:9 sin recortes */}
      <Card className="overflow-hidden py-0">
        <div className="grid gap-0 lg:grid-cols-[440px_1fr]">
          {coverUrl && (
            <div className="relative aspect-video w-full bg-muted">
              <Image
                src={coverUrl}
                alt={event.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 440px"
                className="object-cover"
              />
            </div>
          )}

          <CardHeader className="justify-center space-y-3 py-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                {disciplineMap[event.discipline] ?? event.discipline}
              </Badge>
              <Badge variant="outline">
                {statusMap[event.status] ?? event.status}
              </Badge>
            </div>

            <CardTitle className="text-2xl">{event.name}</CardTitle>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-4" />
                {new Intl.DateTimeFormat("es-PE", {
                  dateStyle: "long",
                  timeStyle: "short",
                }).format(event.eventDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" />
                {event.location}
              </span>
            </div>

            {event.description && (
              <p className="text-sm text-muted-foreground">
                {event.description}
              </p>
            )}
          </CardHeader>
        </div>
      </Card>

      {/* Sección de Distancias */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">
            Distancias y tarifas ({distances.length})
          </h2>
          <p className="text-sm text-muted-foreground">
            Configura cada recorrido disponible para las inscripciones de este
            evento.
          </p>
        </div>

        <div className="grid items-start gap-6 xl:grid-cols-[400px_1fr]">
          <CreateDistanceForm eventId={event.id} />

          {distances.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Route className="mb-2 size-8 text-muted-foreground" />
                <p className="text-sm font-medium">
                  Aún no hay distancias configuradas
                </p>
                <p className="text-xs text-muted-foreground">
                  Agrega al menos una distancia (ej. 5K, 10K, 21K) para abrir
                  inscripciones.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {distances.map((distance) => (
                <Card key={distance.id}>
                  <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                    <div className="space-y-1">
                      <CardTitle className="text-base">
                        {distance.name}
                      </CardTitle>
                      <p className="text-lg font-bold text-primary">
                        {Number(distance.price) === 0
                          ? "Gratuito"
                          : `S/ ${Number(distance.price).toFixed(2)}`}
                      </p>
                    </div>

                    <form action={deleteDistanceAction}>
                      <input type="hidden" name="id" value={distance.id} />
                      <input type="hidden" name="eventId" value={event.id} />
                      <Button
                        type="submit"
                        variant="ghost"
                        size="icon"
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                        aria-label="Eliminar distancia"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </form>
                  </CardHeader>

                  <CardContent className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                    {distance.distanceKm && (
                      <span className="inline-flex items-center gap-1">
                        <Route className="size-3.5" />
                        {Number(distance.distanceKm)} km
                      </span>
                    )}
                    {distance.elevationGainM > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Mountain className="size-3.5" />+
                        {distance.elevationGainM} m D+
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Users className="size-3.5" />
                      {distance.maxCapacity
                        ? `${distance.maxCapacity} cupos`
                        : "Sin límite"}
                    </span>
                    {distance.startTime && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" />
                        Partida {distance.startTime}
                      </span>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sección de Categorías */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">
            Categorías ({categories.length})
          </h2>
          <p className="text-sm text-muted-foreground">
            Define las categorías por edad, género y distancia (Infantil,
            Juvenil, Libre, Máster, Supermáster, etc.).
          </p>
        </div>

        <div className="grid items-start gap-6 xl:grid-cols-[400px_1fr]">
          <CreateCategoryForm
            eventId={event.id}
            distances={distances.map((d) => ({ id: d.id, name: d.name }))}
          />

          {categories.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                <Tags className="size-8 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">
                    Aún no hay categorías configuradas
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Crea categorías manualmente o carga las estándar (Infantil,
                    Juvenil, Libre, Máster A/B y Supermáster en Varones y
                    Damas).
                  </p>
                </div>

                <form action={seedDefaultCategoriesAction}>
                  <input type="hidden" name="eventId" value={event.id} />
                  <Button type="submit" variant="secondary" size="sm">
                    <Sparkles className="mr-2 size-4" />
                    Cargar categorías estándar (12)
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {categories.map((cat) => (
                <Card key={cat.id}>
                  <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                    <div className="space-y-1.5">
                      <CardTitle className="text-base">{cat.name}</CardTitle>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="secondary">
                          {genderMap[cat.gender] ?? cat.gender}
                        </Badge>
                        <Badge variant="outline">
                          {formatAgeRange(cat.minAge, cat.maxAge)}
                        </Badge>
                        <Badge variant="outline">
                          {cat.distanceId
                            ? (distanceNameMap[cat.distanceId] ?? "Distancia")
                            : "Todas las distancias"}
                        </Badge>
                      </div>
                    </div>

                    <form action={deleteCategoryAction}>
                      <input type="hidden" name="id" value={cat.id} />
                      <input type="hidden" name="eventId" value={event.id} />
                      <Button
                        type="submit"
                        variant="ghost"
                        size="icon"
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                        aria-label="Eliminar categoría"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </form>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
