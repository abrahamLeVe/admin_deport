import { z } from "zod"

export const DISCIPLINE_OPTIONS = [
  { value: "running", label: "Running / Carrera de calle" },
  { value: "atletismo", label: "Atletismo (Pista)" },
  { value: "fondo", label: "Fondo / Media Maratón / Maratón" },
  { value: "trail", label: "Trail Running" },
  { value: "duatlon", label: "Duatlón" },
  { value: "triatlon", label: "Triatlón" },
  { value: "caminata", label: "Caminata" },
] as const

export const STATUS_OPTIONS = [
  { label: "Borrador", value: "draft" },
  { label: "Publicado", value: "published" },
  { label: "Inscripciones cerradas", value: "closed" },
  { label: "Finalizado", value: "completed" },
  { label: "Cancelado", value: "cancelled" },
]

export const createEventSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(120, "El nombre es demasiado largo."),
  discipline: z.enum([
    "running",
    "atletismo",
    "fondo",
    "trail",
    "duatlon",
    "triatlon",
    "caminata",
  ]),
  eventDate: z.string().min(1, "Selecciona la fecha del evento."),
  location: z.string().trim().min(2, "Ingresa el lugar o ciudad del evento."),
  bannerDesktopKey: z.string().trim().optional(),
  coverSquareKey: z.string().trim().optional(),
  description: z.string().trim().max(500).optional(),
  status: z
    .enum(["draft", "published", "closed", "completed", "cancelled"])
    .default("draft"),
})

export const createDistanceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ingresa un nombre (ej. 10K, 21K, Sprint).")
    .max(60, "El nombre es demasiado largo."),
  distanceKm: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || (!Number.isNaN(Number(val)) && Number(val) > 0),
      "Ingresa una distancia válida en km."
    ),
  elevationGainM: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || (Number.isInteger(Number(val)) && Number(val) >= 0),
      "El desnivel debe ser un número entero mayor o igual a 0."
    ),
  price: z
    .string()
    .trim()
    .refine(
      (val) => val !== "" && !Number.isNaN(Number(val)) && Number(val) >= 0,
      "Ingresa un precio válido (0 si es gratuito)."
    ),
  maxCapacity: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || (Number.isInteger(Number(val)) && Number(val) > 0),
      "El cupo máximo debe ser mayor a 0."
    ),
  startTime: z.string().trim().max(10, "Hora inválida.").optional(),
})

export const CATEGORY_GENDER_OPTIONS = [
  { label: "Mixto / General", value: "all" },
  { label: "Varones", value: "male" },
  { label: "Damas", value: "female" },
]

export const createCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Ingresa el nombre de la categoría (ej. Libre, Máster A).")
      .max(60, "El nombre es demasiado largo."),
    gender: z.enum(["all", "male", "female"]).default("all"),
    distanceId: z.string().trim().optional(),
    minAge: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) =>
          !val ||
          (Number.isInteger(Number(val)) &&
            Number(val) >= 0 &&
            Number(val) <= 120),
        "Ingresa una edad mínima válida (0–120)."
      ),
    maxAge: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) =>
          !val ||
          (Number.isInteger(Number(val)) &&
            Number(val) >= 0 &&
            Number(val) <= 120),
        "Ingresa una edad máxima válida (0–120)."
      ),
  })
  .refine(
    (data) => {
      if (data.minAge && data.maxAge) {
        return Number(data.maxAge) >= Number(data.minAge)
      }
      return true
    },
    {
      message: "La edad máxima debe ser mayor o igual a la mínima.",
      path: ["maxAge"],
    }
  )

export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type CreateEventInput = z.infer<typeof createEventSchema>
export type CreateDistanceInput = z.infer<typeof createDistanceSchema>
