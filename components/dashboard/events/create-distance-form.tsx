"use client"

import { useActionState, useEffect, useRef } from "react"
import { AlertCircle, CheckCircle2, Loader2, Plus } from "lucide-react"

import {
  createDistanceAction,
  type DistanceActionState,
} from "@/app/dashboard/events/[id]/actions"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const initialState: DistanceActionState = {}

type CreateDistanceFormProps = {
  eventId: string
}

export function CreateDistanceForm({ eventId }: CreateDistanceFormProps) {
  const boundAction = createDistanceAction.bind(null, eventId)
  const [state, formAction, isPending] = useActionState(
    boundAction,
    initialState
  )
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset()
    }
  }, [state.success])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Agregar distancia</CardTitle>
        <CardDescription>
          Define las modalidades de la carrera (5K, 10K, 21K, Sprint, etc.).
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          ref={formRef}
          action={formAction}
          noValidate
          className="space-y-4"
        >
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

          <div className="space-y-1.5">
            <Label htmlFor="distance-name">Nombre</Label>
            <Input
              id="distance-name"
              name="name"
              defaultValue={state.values?.name ?? ""}
              placeholder="Ej. 10K, 21K Trail, Caminata 5K"
              disabled={isPending}
            />
            {state.errors?.name && (
              <p className="text-xs text-destructive">{state.errors.name[0]}</p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="distanceKm">Distancia (km)</Label>
              <Input
                id="distanceKm"
                name="distanceKm"
                type="number"
                step="0.01"
                min="0"
                defaultValue={state.values?.distanceKm ?? ""}
                placeholder="Ej. 10"
                disabled={isPending}
              />
              {state.errors?.distanceKm && (
                <p className="text-xs text-destructive">
                  {state.errors.distanceKm[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="elevationGainM">Desnivel D+ (m)</Label>
              <Input
                id="elevationGainM"
                name="elevationGainM"
                type="number"
                min="0"
                defaultValue={state.values?.elevationGainM ?? "0"}
                placeholder="0"
                disabled={isPending}
              />
              {state.errors?.elevationGainM && (
                <p className="text-xs text-destructive">
                  {state.errors.elevationGainM[0]}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="price">Precio (S/)</Label>
              <Input
                id="price"
                name="price"
                type="number"
                step="0.01"
                min="0"
                defaultValue={state.values?.price ?? "0"}
                placeholder="50.00"
                disabled={isPending}
              />
              {state.errors?.price && (
                <p className="text-xs text-destructive">
                  {state.errors.price[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="maxCapacity">Cupos</Label>
              <Input
                id="maxCapacity"
                name="maxCapacity"
                type="number"
                min="1"
                defaultValue={state.values?.maxCapacity ?? ""}
                placeholder="Sin límite"
                disabled={isPending}
              />
              {state.errors?.maxCapacity && (
                <p className="text-xs text-destructive">
                  {state.errors.maxCapacity[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="startTime">Partida</Label>
              <Input
                id="startTime"
                name="startTime"
                type="time"
                defaultValue={state.values?.startTime ?? ""}
                disabled={isPending}
              />
              {state.errors?.startTime && (
                <p className="text-xs text-destructive">
                  {state.errors.startTime[0]}
                </p>
              )}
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
                Agregar distancia
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
