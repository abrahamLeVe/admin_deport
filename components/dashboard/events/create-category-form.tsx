"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { AlertCircle, CheckCircle2, Loader2, Plus } from "lucide-react"

import {
  createCategoryAction,
  type CategoryActionState,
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CATEGORY_GENDER_OPTIONS } from "@/db/schema/events-schema"

const initialState: CategoryActionState = {}

type CreateCategoryFormProps = {
  eventId: string
  distances: { id: string; name: string }[]
}

export function CreateCategoryForm({
  eventId,
  distances,
}: CreateCategoryFormProps) {
  const boundAction = createCategoryAction.bind(null, eventId)
  const [state, formAction, isPending] = useActionState(
    boundAction,
    initialState
  )
  const formRef = useRef<HTMLFormElement>(null)

  const [gender, setGender] = useState("all")
  const [distanceId, setDistanceId] = useState("all")

  const distanceOptions = [
    { label: "Todas las distancias", value: "all" },
    ...distances.map((d) => ({ label: d.name, value: d.id })),
  ]

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset()
      setGender("all")
      setDistanceId("all")
    }
  }, [state.success])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Agregar categoría</CardTitle>
        <CardDescription>
          Crea categorías personalizadas por nombre, género, rango de edad y
          distancia.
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
            <Label htmlFor="category-name">Nombre de la categoría</Label>
            <Input
              id="category-name"
              name="name"
              defaultValue={state.values?.name ?? ""}
              placeholder="Ej. Infantil, Juvenil, Libre, Máster A, Supermáster"
              disabled={isPending}
            />
            {state.errors?.name && (
              <p className="text-xs text-destructive">{state.errors.name[0]}</p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="category-gender">Género</Label>
              <Select
                name="gender"
                items={CATEGORY_GENDER_OPTIONS}
                value={gender}
                onValueChange={(value) => {
                  if (value) setGender(value)
                }}
                disabled={isPending}
              >
                <SelectTrigger id="category-gender" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {CATEGORY_GENDER_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category-distance">Aplica a distancia</Label>
              <Select
                name="distanceId"
                items={distanceOptions}
                value={distanceId}
                onValueChange={(value) => {
                  if (value) setDistanceId(value)
                }}
                disabled={isPending}
              >
                <SelectTrigger id="category-distance" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {distanceOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="minAge">Edad mínima (opcional)</Label>
              <Input
                id="minAge"
                name="minAge"
                type="number"
                min="0"
                max="120"
                defaultValue={state.values?.minAge ?? ""}
                placeholder="Ej. 18"
                disabled={isPending}
              />
              {state.errors?.minAge && (
                <p className="text-xs text-destructive">
                  {state.errors.minAge[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="maxAge">Edad máxima (opcional)</Label>
              <Input
                id="maxAge"
                name="maxAge"
                type="number"
                min="0"
                max="120"
                defaultValue={state.values?.maxAge ?? ""}
                placeholder="Ej. 39 (vacío = a más)"
                disabled={isPending}
              />
              {state.errors?.maxAge && (
                <p className="text-xs text-destructive">
                  {state.errors.maxAge[0]}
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
                Agregar categoría
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
