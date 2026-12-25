import { z } from "zod";

const optional = z.preprocess((value) => value || undefined, z.string().optional());

const schema = z
  .object({
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    ASAAS_API_KEY: optional,
    ASAAS_CUSTOMER_ID: optional,
    ASAAS_WEBHOOK_TOKEN: optional,
  })
  .refine((env) => !env.ASAAS_API_KEY || (env.ASAAS_CUSTOMER_ID && env.ASAAS_WEBHOOK_TOKEN), {
    message: "ASAAS_API_KEY exige também ASAAS_CUSTOMER_ID e ASAAS_WEBHOOK_TOKEN",
  });

const result = schema.safeParse(process.env);
if (!result.success) {
  throw new Error(`Variáveis de ambiente inválidas:\n${z.prettifyError(result.error)}`);
}

export const env = result.data;
