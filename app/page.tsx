// app/page.tsx
import { redirect } from "next/navigation";
import { verifySession } from "@/lib/session";

export const instant = false;

export default async function HomePage() {
  // Si no hay sesión o expiró, verifySession() redirige automáticamente a /login
  await verifySession();

  // Si la sesión es válida, lo manda al dashboard
  redirect("/dashboard");
}
