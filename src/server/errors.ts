import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import type { FormState } from "@/lib/form-state";

export class AppError extends Error {}

export function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

function valuesToRestore(form: FormData): Record<string, string> {
  return Object.fromEntries(
    [...form].filter((entry): entry is [string, string] => typeof entry[1] === "string" && entry[0] !== "password"),
  );
}

export async function runAction(form: FormData, action: () => Promise<FormState | void>): Promise<FormState> {
  try {
    return (await action()) ?? {};
  } catch (error) {
    unstable_rethrow(error);
    const values = valuesToRestore(form);
    if (error instanceof z.ZodError) {
      return { message: "Confira os campos marcados.", fields: z.flattenError(error).fieldErrors, values };
    }
    if (error instanceof AppError) return { message: error.message, values };
    console.error(error);
    return { message: "Deu erro do nosso lado. Tente de novo.", values };
  }
}
