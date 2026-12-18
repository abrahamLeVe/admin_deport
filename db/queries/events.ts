import "server-only"
import { asc, count, desc, eq } from "drizzle-orm"
import { db } from "@/db"
import {
  eventCategories,
  eventDistances,
  eventMedia,
  events,
  NewEventCategory,
  type NewEvent,
  type NewEventDistance,
} from "@/db/schema"

export async function getEvents() {
  return db.select().from(events).orderBy(desc(events.eventDate))
}

export async function getEventsCount() {
  const [result] = await db.select({ total: count() }).from(events)
  return result?.total ?? 0
}

export async function getEventById(id: string) {
  const [event] = await db
    .select()
    .from(events)
    .where(eq(events.id, id))
    .limit(1)

  return event ?? null
}

export async function createEvent(data: NewEvent) {
  const [created] = await db.insert(events).values(data).returning()
  return created
}

export async function deleteEvent(id: string) {
  const [deleted] = await db.delete(events).where(eq(events.id, id)).returning()

  return deleted ?? null
}

// --- Distancias ---

export async function getEventDistances(eventId: string) {
  return db
    .select()
    .from(eventDistances)
    .where(eq(eventDistances.eventId, eventId))
    .orderBy(asc(eventDistances.distanceKm), asc(eventDistances.createdAt))
}

export async function createEventDistance(data: NewEventDistance) {
  const [created] = await db.insert(eventDistances).values(data).returning()
  return created
}

export async function deleteEventDistance(id: string) {
  await db.delete(eventDistances).where(eq(eventDistances.id, id))
}

export async function getEventMedia(eventId: string) {
  return db
    .select()
    .from(eventMedia)
    .where(eq(eventMedia.eventId, eventId))
    .orderBy(asc(eventMedia.sortOrder), desc(eventMedia.createdAt))
}

// --- Categorías (edad / género) ---

export async function getEventCategories(eventId: string) {
  return db
    .select()
    .from(eventCategories)
    .where(eq(eventCategories.eventId, eventId))
    .orderBy(
      asc(eventCategories.sortOrder),
      asc(eventCategories.minAge),
      asc(eventCategories.name)
    )
}

export async function createEventCategory(data: NewEventCategory) {
  const [created] = await db.insert(eventCategories).values(data).returning()
  return created
}

export async function createManyEventCategories(items: NewEventCategory[]) {
  if (items.length === 0) return []
  return db.insert(eventCategories).values(items).returning()
}

export async function deleteEventCategory(id: string) {
  await db.delete(eventCategories).where(eq(eventCategories.id, id))
}
