// drizzle.config.ts
import { config } from "dotenv"
import { defineConfig } from "drizzle-kit"

// Carga .env.local porque Drizzle Kit corre fuera de Next.js
config({ path: ".env.local" })

export default defineConfig({
  schema: "./db/schema/index.ts",
  out: "./db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})