"use client"

import {
  createEventAction,
  type EventActionState,
} from "@/app/dashboard/events/actions"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { DISCIPLINE_OPTIONS, STATUS_OPTIONS } from "@/db/schema/events-schema"
import { AlertCircle, CheckCircle2, Loader2, Plus } from "lucide-react"
import { useActionState, useEffect, useRef, useState } from "react"
import { ImageUpload } from "@/components/dashboard/image-upload"
import { Label } from "@/components/ui/label"

const initialState: EventActionState = {}

export function CreateEventForm() {
  const [state, formAction, isPending] = useActionState(
    createEventAction,
    initialState
  )
  const formRef = useRef<HTMLFormElement>(null)
  const [discipline, setDiscipline] = useState("running")
  const [status, setStatus] = useState("draft")

  const [uploadResetKey, setUploadResetKey] = useState(0)

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset()
      setDiscipline("running")
      setStatus("draft")
      setUploadResetKey((prev) => prev + 1)
    }
  }, [state.success])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Nuevo evento deportivo</CardTitle>
        <CardDescription>
          Registra una carrera, trail, fondo, duatlón, triatlón o caminata.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form ref={formRef} action={formAction} noValidate>
          <FieldGroup>
            {state.message && (
              <div
                role="status"
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                  state.success
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-destructive/40 bg-destructive/10 text-destructive"
                }`}
              >
                {state.success ? (
                  <CheckCircle2 className="size-4 shrink-0" />
                ) : (
                  <AlertCircle className="size-4 shrink-0" />
                )}
                <span>{state.message}</span>
              </div>
            )}

            <Field>
              <FieldLabel htmlFor="name">Nombre del evento</FieldLabel>
              <Input
                id="name"
                name="name"
                placeholder="Ej. Trail Valle del Mantaro 2026"
                defaultValue={state.values?.name}
                disabled={isPending}
                aria-invalid={Boolean(state.errors?.name)}
                autoComplete="on"
              />
              {state.errors?.name && (
                <p className="text-xs text-destructive">
                  {state.errors.name[0]}
                </p>
              )}
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="discipline">Disciplina</FieldLabel>
                <Select
                  name="discipline"
                  items={DISCIPLINE_OPTIONS}
                  value={discipline}
                  onValueChange={(value) => {
                    if (value) setDiscipline(value)
                  }}
                  disabled={isPending}
                >
                  <SelectTrigger id="discipline" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {DISCIPLINE_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="status">Estado</FieldLabel>
                <Select
                  name="status"
                  items={STATUS_OPTIONS}
                  value={status}
                  onValueChange={(value) => {
                    if (value) setStatus(value)
                  }}
                  disabled={isPending}
                >
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {STATUS_OPTIONS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="eventDate">
                Fecha y hora de partida
              </FieldLabel>
              <Input
                id="eventDate"
                name="eventDate"
                type="datetime-local"
                defaultValue={state.values?.eventDate}
                disabled={isPending}
                aria-invalid={Boolean(state.errors?.eventDate)}
              />
              {state.errors?.eventDate && (
                <p className="text-xs text-destructive">
                  {state.errors.eventDate[0]}
                </p>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="location">Lugar / Ciudad</FieldLabel>
              <Input
                id="location"
                name="location"
                placeholder="Ej. Huancayo, Junín"
                defaultValue={state.values?.location}
                disabled={isPending}
                aria-invalid={Boolean(state.errors?.location)}
              />
              {state.errors?.location && (
                <p className="text-xs text-destructive">
                  {state.errors.location[0]}
                </p>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="description">
                Descripción (opcional)
              </FieldLabel>
              <Textarea
                id="description"
                name="description"
                rows={3}
                placeholder="Punto de concentración, detalles de ruta, kit incluido..."
                disabled={isPending}
              />
            </Field>

            <div className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <Label htmlFor="bannerDesktopKey">Portada Desktop (16:9)</Label>
                <ImageUpload
                  key={`desktop-${uploadResetKey}`}
                  name="bannerDesktopKey"
                  folder="covers"
                  aspect="video"
                  label="Subir portada para carrusel desktop"
                  disabled={isPending}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="coverSquareKey">
                  Portada Móvil / Tarjeta (1:1)
                </Label>
                <ImageUpload
                  key={`square-${uploadResetKey}`}
                  name="coverSquareKey"
                  folder="covers"
                  aspect="square"
                  label="Subir portada cuadrada"
                  disabled={isPending}
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Plus className="mr-2 size-4" />
                  Crear evento
                </>
              )}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
