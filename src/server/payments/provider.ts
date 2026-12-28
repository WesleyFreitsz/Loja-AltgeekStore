export interface Charge {
  chargeId: string;
  pixPayload: string;
  pixImage: string;
}

export interface ChargeRequest {
  idempotencyKey: string;
  orderNumber: number;
  amountCents: number;
  expiresAt: Date;
}

export interface PaymentProvider {
  readonly simulated: boolean;
  createCharge(request: ChargeRequest): Promise<Charge>;
  cancelCharge(chargeId: string): Promise<void>;
}
