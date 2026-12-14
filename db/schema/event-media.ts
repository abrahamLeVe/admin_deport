import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import { events } from "./events"

export const eventMediaTypeEnum = pgEnum("event_media_type", [
  "guide", // Mapas de ruta, altimetría, kit, tallas, punto de partida
  "gallery", // Fotos post-carrera
  "sponsor", // Logos de auspiciadores
])

export const eventMedia = pgTable("event_media", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  type: eventMediaTypeEnum("type").notNull(),
  s3Key: text("s3_key").notNull(),
  title: text("title"),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export type EventMedia = typeof eventMedia.$inferSelect
export type NewEventMedia = typeof eventMedia.$inferInsert
