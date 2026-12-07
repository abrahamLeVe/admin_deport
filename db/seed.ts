// db/seed.ts
import bcrypt from "bcryptjs"
import { config } from "dotenv"
import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import { users } from "./schema"

config({ path: ".env.local" })

async function seed() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  })
  const db = drizzle(pool)

  const passwordHash = await bcrypt.hash("Admin1234!", 12)

  await db
    .insert(users)
    .values({
      name: "Administrador",
      email: "admin@deport.com",
      passwordHash,
      role: "admin",
    })
    .onConflictDoNothing({ target: users.email })

  console.log("Seed completado: admin@deport.com / Admin1234!")
  await pool.end()
}

seed().catch((err) => {
  console.error("Error en seed:", err)
  process.exit(1)
})