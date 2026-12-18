"use server"

import { revalidatePath } from "next/cache"
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEventMedia,
} from "@/db/queries/events"
import { createEventSchema } from "@/db/schema/events-schema"
import { verifySession } from "@/lib/session"
import { z } from "zod"
import { deleteS3Object } from "@/lib/s3"

export type EventActionState = {
  success?: boolean
  message?: string
  errors?: {
    name?: string[]
    discipline?: string[]
    eventDate?: string[]
    location?: string[]
    description?: string[]
    status?: string[]
  }
  values?: {
    name?: string
    discipline?: string
    eventDate?: string
    location?: string
    description?: string
    status?: string
  }
}

function generateSlug(name: string) {
  const base = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

  const suffix = Math.random().toString(36).slice(2, 6)
  return `${base}-${suffix}`
}

export async function createEventAction(
  _prevState: EventActionState,
  formData: FormData
): Promise<EventActionState> {
  await verifySession()

  const rawName = String(formData.get("name") ?? "")
  const rawDiscipline = String(formData.get("discipline") ?? "running")
  const rawEventDate = String(formData.get("eventDate") ?? "")
  const rawLocation = String(formData.get("location") ?? "")
  const rawDescription = String(formData.get("description") ?? "")
  const rawStatus = String(formData.get("status") ?? "draft")
  const rawBannerDesktopKey = String(formData.get("bannerDesktopKey") ?? "")
  const rawCoverSquareKey = String(formData.get("coverSquareKey") ?? "")

  const parsed = createEventSchema.safeParse({
    name: rawName,
    discipline: rawDiscipline,
    eventDate: rawEventDate,
    location: rawLocation,
    description: rawDescription,
    status: rawStatus,
    bannerDesktopKey: rawBannerDesktopKey,
    coverSquareKey: rawCoverSquareKey,
  })

  if (!parsed.success) {
    return {
      errors: z.flattenError(parsed.error).fieldErrors,
      values: {
        name: rawName,
        eventDate: rawEventDate,
        location: rawLocation,
        description: rawDescription,
      },
    }
  }

  const {
    name,
    discipline,
    eventDate,
    location,
    description,
    status,
    bannerDesktopKey,
    coverSquareKey,
  } = parsed.data

  await createEvent({
    name,
    slug: generateSlug(name),
    discipline,
    eventDate: new Date(eventDate),
    location,
    description: description || null,
    status,
    bannerDesktopKey: bannerDesktopKey || null,
    coverSquareKey: coverSquareKey || null,
  })

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/events")

  return {
    success: true,
    message: "Evento creado correctamente.",
  }
}

export async function deleteEventAction(formData: FormData) {
  await verifySession()

  const id = String(formData.get("id") ?? "")
  if (!id) return

  // 1. Obtener el evento y su galería ANTES de borrar (por el ON DELETE CASCADE)
  const [event, mediaItems] = await Promise.all([
    getEventById(id),
    getEventMedia(id),
  ])

  if (!event) return

  // 2. Proteger el historial: no permitir borrado definitivo de eventos finalizados
  // (Más adelante aquí también validaremos que no tenga inscripciones)
  if (event.status === "completed") {
    return
  }

  // 3. Recolectar todas las llaves de S3 asociadas al evento
  const s3Keys = [
    event.bannerDesktopKey,
    event.coverSquareKey,
    ...mediaItems.map((item) => item.s3Key),
  ].filter((key): key is string => Boolean(key))

  // 4. Borrar de PostgreSQL
  await deleteEvent(id)

  // 5. Borrar todas las imágenes en S3 en paralelo
  if (s3Keys.length > 0) {
    await Promise.allSettled(s3Keys.map((key) => deleteS3Object(key)))
  }

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/events")
}
