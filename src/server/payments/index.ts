import { env } from "../env";
import { createAsaasProvider } from "./asaas";
import type { PaymentProvider } from "./provider";
import { simulatedProvider } from "./simulated";

export const paymentProvider: PaymentProvider =
  env.ASAAS_API_KEY && env.ASAAS_CUSTOMER_ID
    ? createAsaasProvider(env.ASAAS_API_KEY, env.ASAAS_CUSTOMER_ID)
    : simulatedProvider;
