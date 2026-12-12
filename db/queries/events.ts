import "server-only"
import { count, desc, eq } from "drizzle-orm"
import { db } from "@/db"
import { events, type NewEvent } from "@/db/schema"

export async function getEvents() {
  return db.select().from(events).orderBy(desc(events.eventDate))
}

export async function getEventsCount() {
  const [result] = await db.select({ total: count() }).from(events)
  return result?.total ?? 0
}

export async function createEvent(data: NewEvent) {
  const [created] = await db.insert(events).values(data).returning()
  return created
}

export async function deleteEvent(id: string) {
  await db.delete(events).where(eq(events.id, id))
}