import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { env } from "@/server/env";
import { handlePaymentEvent } from "@/server/payments/events";

const eventSchema = z.object({
  id: z.string().min(1).max(200),
  event: z.string().min(1).max(100),
  payment: z.object({
    externalReference: z.string().nullish(),
    value: z.number(),
  }),
});

const digest = (value: string) => createHash("sha256").update(value).digest();

function hasValidToken(request: Request): boolean {
  const received = request.headers.get("asaas-access-token");
  if (!env.ASAAS_WEBHOOK_TOKEN || !received) return false;
  return timingSafeEqual(digest(received), digest(env.ASAAS_WEBHOOK_TOKEN));
}

export async function POST(request: Request): Promise<Response> {
  if (!hasValidToken(request)) return Response.json({ error: "Token inválido" }, { status: 401 });
  const body = eventSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Evento em formato desconhecido" }, { status: 400 });
  const { id, event: type, payment } = body.data;
  if (!payment.externalReference) return Response.json({ result: "ignored" });
  const result = await handlePaymentEvent({
    id,
    type,
    orderId: payment.externalReference,
    amountCents: Math.round(payment.value * 100),
  });
  return Response.json({ result });
}
