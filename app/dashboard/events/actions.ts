"use server"

import { revalidatePath } from "next/cache"
import { createEvent, deleteEvent } from "@/db/queries/events"
import { createEventSchema } from "@/db/schema/events-schema"
import { verifySession } from "@/lib/session"
import { z } from "zod"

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

  await deleteEvent(id)

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/events")
}
