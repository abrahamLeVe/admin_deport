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

export type CreateEventInput = z.infer<typeof createEventSchema>
