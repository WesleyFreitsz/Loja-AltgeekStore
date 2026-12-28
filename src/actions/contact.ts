"use server";

import { z } from "zod";
import type { FormState } from "@/lib/form-state";
import { prisma } from "@/server/db";
import { runAction } from "@/server/errors";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Escreva seu nome").max(60),
  email: z.string().trim().pipe(z.email("Escreva um e-mail válido").max(120)),
  message: z.string().trim().min(10, "Conte um pouco mais, em pelo menos 10 letras").max(2000, "Use até 2000 caracteres"),
});

export async function sendContactAction(_: FormState, form: FormData): Promise<FormState> {
  return runAction(form, async () => {
    const isBot = form.get("website") !== "";
    if (!isBot) await prisma.contactMessage.create({ data: contactSchema.parse(Object.fromEntries(form)) });
    return { success: "Mensagem guardada. Obrigado por escrever." };
  });
}
