import {
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"

export const eventDisciplineEnum = pgEnum("event_discipline", [
  "running",
  "atletismo",
  "fondo",
  "trail",
  "duatlon",
  "triatlon",
  "caminata",
])

export const eventStatusEnum = pgEnum("event_status", [
  "draft",
  "published",
  "closed",
  "completed",
  "cancelled",
])

export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  discipline: eventDisciplineEnum("discipline").notNull(),
  eventDate: timestamp("event_date").notNull(),
  location: text("location").notNull(),
  description: text("description"),
  bannerDesktopKey: text("banner_desktop_key"), // Portada 16:9 (carrusel desktop)
  coverSquareKey: text("cover_square_key"), // Portada 1:1 (carrusel móvil y tarjetas)
  status: eventStatusEnum("status").default("draft").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

export const eventDistances = pgTable("event_distances", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // Ej: "10K", "21K", "Sprint"
  distanceKm: numeric("distance_km", { precision: 6, scale: 2 }),
  elevationGainM: integer("elevation_gain_m").default(0).notNull(), // D+ para trail
  price: numeric("price", { precision: 10, scale: 2 })
    .default("0.00")
    .notNull(),
  maxCapacity: integer("max_capacity"),
  startTime: text("start_time"), // Ej: "07:00"
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const categoryGenderEnum = pgEnum("category_gender", [
  "all",
  "male",
  "female",
])

export const eventCategories = pgTable("event_categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  distanceId: uuid("distance_id").references(() => eventDistances.id, {
    onDelete: "cascade",
  }), // null = aplica a todas las distancias del evento
  name: text("name").notNull(), // Ej: "Infantil", "Juvenil", "Libre", "Máster A", "Supermáster"
  gender: categoryGenderEnum("gender").default("all").notNull(),
  minAge: integer("min_age"),
  maxAge: integer("max_age"),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export type EventCategory = typeof eventCategories.$inferSelect
export type NewEventCategory = typeof eventCategories.$inferInsert
export type Event = typeof events.$inferSelect
export type NewEvent = typeof events.$inferInsert
export type EventDistance = typeof eventDistances.$inferSelect
export type NewEventDistance = typeof eventDistances.$inferInsert
