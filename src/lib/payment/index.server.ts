import { simulatedProvider } from "./simulated.server";
import type { PaymentProvider } from "./types";

export function getPaymentProvider(): PaymentProvider {
  return simulatedProvider;
}
