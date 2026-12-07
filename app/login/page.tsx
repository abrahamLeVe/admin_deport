import type { Metadata } from "next"
import { Trophy } from "lucide-react"

import { LoginForm } from "@/components/login-form"
import { ModeToggle } from "@/components/mode-toggle"

export const metadata: Metadata = {
  title: "Iniciar sesión | Admin Deport",
  description: "Acceso al panel de administración deportiva.",
}

export default function LoginPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Panel izquierdo de marca (solo desktop) */}
      <aside className="relative hidden flex-col justify-between bg-zinc-950 p-10 text-zinc-50 dark:border-r lg:flex">
        <div className="flex items-center gap-2.5 text-lg font-semibold">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Trophy className="size-5" />
          </div>
          <span>Admin Deport</span>
        </div>

        <div className="max-w-md space-y-3">
          <h1 className="text-3xl font-bold tracking-tight">
            Gestión centralizada de torneos, equipos y estadísticas.
          </h1>
          <p className="text-sm text-zinc-400">
            Controla inscripciones, programación de partidos y resultados en
            tiempo real desde un solo lugar.
          </p>
        </div>

        <p className="text-xs text-zinc-500">
          © <CopyrightYear /> Admin Deport. Acceso restringido a
          personal autorizado.
        </p>
      </aside>

      {/* Panel derecho con formulario */}
      <main className="relative flex flex-col items-center justify-center p-6 md:p-10">
        <div className="absolute right-6 top-6">
          <ModeToggle />
        </div>

        <div className="mb-6 flex items-center gap-2 font-semibold lg:hidden">
          <Trophy className="size-5 text-primary" />
          <span>Admin Deport</span>
        </div>

        <LoginForm />
      </main>
    </div>
  )
}

async function CopyrightYear() {
  "use cache"
  return <>{new Date().getFullYear()}</>
}