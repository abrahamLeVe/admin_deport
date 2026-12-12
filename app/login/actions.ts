"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { getUserByEmail } from "@/db/queries/users";
import { loginSchema } from "@/db/schema/auth-schema";
import { createSession, deleteSession } from "@/lib/session";
import { z } from "zod";

export type LoginActionState = {
  message?: string;
  errors?: {
    email?: string[];
    password?: string[];
  };
  values?: {
    email?: string;
  };
};

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const rawEmail = String(formData.get("email") ?? "");
  const rawPassword = String(formData.get("password") ?? "");
  const remember = formData.get("remember") === "on";

  const parsed = loginSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
    remember,
  });

  if (!parsed.success) {
    return {
      errors: z.flattenError(parsed.error).fieldErrors,
      values: { email: rawEmail },
    };
  }

  const { email, password } = parsed.data;

  const user = await getUserByEmail(email);
  const isValidPassword = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false;

  if (!user || !isValidPassword) {
    return {
      message: "Correo o contraseña incorrectos.",
      values: { email },
    };
  }

  await createSession(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
    },
    remember,
  );

  redirect("/dashboard");
}

export async function logoutAction() {
  await deleteSession();
  redirect("/login");
}
