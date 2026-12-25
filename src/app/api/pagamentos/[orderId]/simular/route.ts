import { findOrderForUser } from "@/server/orders";
import { paymentProvider } from "@/server/payments";
import { handlePaymentEvent } from "@/server/payments/events";
import { getUser } from "@/server/session";

const notFound = () => Response.json({ error: "Não encontrado" }, { status: 404 });

export async function POST(_: Request, { params }: { params: Promise<{ orderId: string }> }): Promise<Response> {
  if (!paymentProvider.simulated) return notFound();
  const user = await getUser();
  const order = user && (await findOrderForUser((await params).orderId, user.id));
  if (!order?.chargeId) return notFound();
  await handlePaymentEvent({
    id: `${order.chargeId}_paid`,
    type: "PAYMENT_RECEIVED",
    orderId: order.id,
    amountCents: order.totalCents,
  });
  return new Response(null, { status: 303, headers: { location: `/pedido/${order.id}` } });
}
