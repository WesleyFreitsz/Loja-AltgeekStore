import type { PaymentProvider } from "./provider";

export const simulatedProvider: PaymentProvider = {
  simulated: true,
  async createCharge({ idempotencyKey, orderNumber }) {
    return {
      chargeId: `sim_${idempotencyKey}`,
      pixPayload: `PIX-DE-MENTIRA-ALTGEEKSTORE-PEDIDO-${orderNumber}`,
      pixImage: "/pix-simulado.svg",
    };
  },
  async cancelCharge() {},
};
