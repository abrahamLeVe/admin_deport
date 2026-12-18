"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import {
  createEventCategory,
  createEventDistance,
  createManyEventCategories,
  deleteEventCategory,
  deleteEventDistance,
  getEventCategories,
} from "@/db/queries/events"
import {
  createCategorySchema,
  createDistanceSchema,
} from "@/db/schema/events-schema"
import { verifySession } from "@/lib/session"

export type DistanceActionState = {
  success?: boolean
  message?: string
  errors?: {
    name?: string[]
    distanceKm?: string[]
    elevationGainM?: string[]
    price?: string[]
    maxCapacity?: string[]
    startTime?: string[]
  }
  values?: {
    name?: string
    distanceKm?: string
    elevationGainM?: string
    price?: string
    maxCapacity?: string
    startTime?: string
  }
}

export async function createDistanceAction(
  eventId: string,
  _prevState: DistanceActionState,
  formData: FormData
): Promise<DistanceActionState> {
  await verifySession()

  const rawName = String(formData.get("name") ?? "")
  const rawDistanceKm = String(formData.get("distanceKm") ?? "")
  const rawElevationGainM = String(formData.get("elevationGainM") ?? "")
  const rawPrice = String(formData.get("price") ?? "0")
  const rawMaxCapacity = String(formData.get("maxCapacity") ?? "")
  const rawStartTime = String(formData.get("startTime") ?? "")

  const parsed = createDistanceSchema.safeParse({
    name: rawName,
    distanceKm: rawDistanceKm,
    elevationGainM: rawElevationGainM,
    price: rawPrice,
    maxCapacity: rawMaxCapacity,
    startTime: rawStartTime,
  })

  if (!parsed.success) {
    return {
      errors: z.flattenError(parsed.error).fieldErrors,
      values: {
        name: rawName,
        distanceKm: rawDistanceKm,
        elevationGainM: rawElevationGainM,
        price: rawPrice,
        maxCapacity: rawMaxCapacity,
        startTime: rawStartTime,
      },
    }
  }

  const { name, distanceKm, elevationGainM, price, maxCapacity, startTime } =
    parsed.data

  await createEventDistance({
    eventId,
    name,
    distanceKm: distanceKm ? Number(distanceKm).toFixed(2) : null,
    elevationGainM: elevationGainM ? Number(elevationGainM) : 0,
    price: Number(price).toFixed(2),
    maxCapacity: maxCapacity ? Number(maxCapacity) : null,
    startTime: startTime || null,
  })

  revalidatePath(`/dashboard/events/${eventId}`)

  return {
    success: true,
    message: `Distancia "${name}" agregada.`,
  }
}

export async function deleteDistanceAction(formData: FormData) {
  await verifySession()

  const id = String(formData.get("id") ?? "")
  const eventId = String(formData.get("eventId") ?? "")
  if (!id || !eventId) return

  await deleteEventDistance(id)
  revalidatePath(`/dashboard/events/${eventId}`)
}

export type CategoryActionState = {
  success?: boolean
  message?: string
  errors?: {
    name?: string[]
    gender?: string[]
    distanceId?: string[]
    minAge?: string[]
    maxAge?: string[]
  }
  values?: {
    name?: string
    minAge?: string
    maxAge?: string
  }
}
const GENDER_LABELS: Record<string, string> = {
  all: "Mixto / General",
  male: "Varones",
  female: "Damas",
}

function formatAgeLabel(minAge: number | null, maxAge: number | null) {
  if (minAge !== null && maxAge !== null) return `${minAge}–${maxAge} años`
  if (minAge !== null) return `${minAge}+ años`
  if (maxAge !== null) return `hasta ${maxAge} años`
  return "todas las edades"
}

function findCategoryConflict(
  candidate: {
    gender: "all" | "male" | "female"
    distanceId: string | null
    minAge: number | null
    maxAge: number | null
  },
  existing: {
    name: string
    gender: "all" | "male" | "female"
    distanceId: string | null
    minAge: number | null
    maxAge: number | null
  }[]
) {
  const candMin = candidate.minAge ?? 0
  const candMax = candidate.maxAge ?? Number.POSITIVE_INFINITY

  return existing.find((cat) => {
    // 1. ¿Chocan en género? ("all" choca con todos)
    const genderOverlaps =
      candidate.gender === "all" ||
      cat.gender === "all" ||
      candidate.gender === cat.gender

    if (!genderOverlaps) return false

    // 2. ¿Chocan en distancia? (null = "Todas las distancias", choca con todas)
    const distanceOverlaps =
      !candidate.distanceId ||
      !cat.distanceId ||
      candidate.distanceId === cat.distanceId

    if (!distanceOverlaps) return false

    // 3. ¿Chocan en rango de edad?
    const catMin = cat.minAge ?? 0
    const catMax = cat.maxAge ?? Number.POSITIVE_INFINITY

    return candMin <= catMax && catMin <= candMax
  })
}

export async function createCategoryAction(
  eventId: string,
  _prevState: CategoryActionState,
  formData: FormData
): Promise<CategoryActionState> {
  await verifySession()

  const rawName = String(formData.get("name") ?? "")
  const rawGender = String(formData.get("gender") ?? "all")
  const rawDistanceId = String(formData.get("distanceId") ?? "all")
  const rawMinAge = String(formData.get("minAge") ?? "")
  const rawMaxAge = String(formData.get("maxAge") ?? "")

  const parsed = createCategorySchema.safeParse({
    name: rawName,
    gender: rawGender,
    distanceId: rawDistanceId === "all" ? "" : rawDistanceId,
    minAge: rawMinAge,
    maxAge: rawMaxAge,
  })

  if (!parsed.success) {
    return {
      errors: z.flattenError(parsed.error).fieldErrors,
      values: {
        name: rawName,
        minAge: rawMinAge,
        maxAge: rawMaxAge,
      },
    }
  }

  const { name, gender, distanceId, minAge, maxAge } = parsed.data

  const parsedMinAge = minAge ? Number(minAge) : null
  const parsedMaxAge = maxAge ? Number(maxAge) : null
  const parsedDistanceId = distanceId || null

  // Validar conflicto contra las categorías ya registradas en este evento
  const existingCategories = await getEventCategories(eventId)
  const conflict = findCategoryConflict(
    {
      gender,
      distanceId: parsedDistanceId,
      minAge: parsedMinAge,
      maxAge: parsedMaxAge,
    },
    existingCategories
  )

  if (conflict) {
    return {
      success: false,
      message: `Conflicto de edades con "${conflict.name}" (${GENDER_LABELS[conflict.gender]}, ${formatAgeLabel(conflict.minAge, conflict.maxAge)}). Ajusta el rango, género o distancia.`,
      values: {
        name: rawName,
        minAge: rawMinAge,
        maxAge: rawMaxAge,
      },
    }
  }

  await createEventCategory({
    eventId,
    distanceId: parsedDistanceId,
    name,
    gender,
    minAge: parsedMinAge,
    maxAge: parsedMaxAge,
  })

  revalidatePath(`/dashboard/events/${eventId}`)

  return {
    success: true,
    message: `Categoría "${name}" agregada.`,
  }
}

export async function seedDefaultCategoriesAction(formData: FormData) {
  await verifySession()

  const eventId = String(formData.get("eventId") ?? "")
  if (!eventId) return

  const presets = [
    { name: "Infantil", minAge: 6, maxAge: 12, sortOrder: 1 },
    { name: "Juvenil", minAge: 13, maxAge: 17, sortOrder: 2 },
    { name: "Libre", minAge: 18, maxAge: 39, sortOrder: 3 },
    { name: "Máster A", minAge: 40, maxAge: 49, sortOrder: 4 },
    { name: "Máster B", minAge: 50, maxAge: 59, sortOrder: 5 },
    { name: "Supermáster", minAge: 60, maxAge: null, sortOrder: 6 },
  ]

  await createManyEventCategories(
    presets.flatMap((cat) => [
      {
        eventId,
        name: cat.name,
        gender: "male" as const,
        minAge: cat.minAge,
        maxAge: cat.maxAge,
        sortOrder: cat.sortOrder * 2 - 1,
      },
      {
        eventId,
        name: cat.name,
        gender: "female" as const,
        minAge: cat.minAge,
        maxAge: cat.maxAge,
        sortOrder: cat.sortOrder * 2,
      },
    ])
  )

  revalidatePath(`/dashboard/events/${eventId}`)
}

export async function deleteCategoryAction(formData: FormData) {
  await verifySession()

  const id = String(formData.get("id") ?? "")
  const eventId = String(formData.get("eventId") ?? "")
  if (!id || !eventId) return

  await deleteEventCategory(id)
  revalidatePath(`/dashboard/events/${eventId}`)
}
