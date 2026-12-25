import { z } from "zod";
import type { PaymentProvider } from "./provider";

const BASE_URL = "https://api-sandbox.asaas.com/v3";

const paymentSchema = z.object({ id: z.string() });
const paymentListSchema = z.object({ data: z.array(paymentSchema) });
const qrCodeSchema = z.object({ encodedImage: z.string(), payload: z.string() });

const saoPauloDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" });

export function createAsaasProvider(apiKey: string, customerId: string): PaymentProvider {
  async function request(method: "GET" | "POST" | "DELETE", path: string, body?: object): Promise<unknown> {
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: { access_token: apiKey, "content-type": "application/json", "user-agent": "altgeekstore" },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`Asaas ${method} ${path.split("?")[0]} respondeu ${response.status}`);
    return response.json();
  }

  // shortcut: a Asaas não tem chave de idempotência, então buscar antes de criar não cobre dois pedidos no mesmo instante; trocar por trava no banco se sair do sandbox
  async function findOrCreatePayment(reference: string, payment: object): Promise<string> {
    const query = new URLSearchParams({ externalReference: reference });
    const existing = paymentListSchema.parse(await request("GET", `/payments?${query}`)).data[0];
    return (existing ?? paymentSchema.parse(await request("POST", "/payments", payment))).id;
  }

  return {
    simulated: false,
    async createCharge({ idempotencyKey, orderNumber, amountCents, expiresAt }) {
      const chargeId = await findOrCreatePayment(idempotencyKey, {
        customer: customerId,
        billingType: "PIX",
        value: amountCents / 100,
        dueDate: saoPauloDate.format(expiresAt),
        description: `AltGeekStore, pedido ${orderNumber}`,
        externalReference: idempotencyKey,
      });
      const qrCode = qrCodeSchema.parse(await request("GET", `/payments/${chargeId}/pixQrCode`));
      return { chargeId, pixPayload: qrCode.payload, pixImage: `data:image/png;base64,${qrCode.encodedImage}` };
    },
    async cancelCharge(chargeId) {
      await request("DELETE", `/payments/${chargeId}`);
    },
  };
}
