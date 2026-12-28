"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/lib/form-state";
import { safeReturnPath } from "@/lib/return-path";
import { logIn, signUp } from "@/server/auth";
import { runAction } from "@/server/errors";
import { endSession, startSession } from "@/server/session";

const email = z.string().trim().toLowerCase().pipe(z.email("Escreva um e-mail válido").max(120));
const loginSchema = z.object({ email, password: z.string().min(1, "Digite sua senha").max(200) });
const signUpSchema = z.object({
  name: z.string().trim().min(2, "Como podemos te chamar?").max(60),
  email,
  password: z.string().min(8, "Use pelo menos 8 caracteres").max(200),
});

export async function logInAction(_: FormState, form: FormData): Promise<FormState> {
  return runAction(form, async () => {
    const credentials = loginSchema.parse(Object.fromEntries(form));
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
    await startSession(await logIn(credentials, ip));
    redirect(safeReturnPath(form.get("voltar")));
  });
}

export async function signUpAction(_: FormState, form: FormData): Promise<FormState> {
  return runAction(form, async () => {
    await startSession(await signUp(signUpSchema.parse(Object.fromEntries(form))));
    redirect(safeReturnPath(form.get("voltar")));
  });
}

export async function logOutAction(): Promise<void> {
  await endSession();
  redirect("/");
}
