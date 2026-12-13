import type { PaymentProvider } from "./types";

// Test provider: no money moves and card details are never stored or logged.
// A card number ending in 0002 is declined; every other 16-digit number is approved.
export const simulatedProvider: PaymentProvider = {
  id: "simulasyon",
  async charge(request) {
    const number = request.card.number.replace(/\D/g, "");
    if (number.endsWith("0002")) {
      return { ok: false, message: "Kart bankanız tarafından reddedildi (test senaryosu)." };
    }
    return { ok: true, reference: `SIM-${crypto.randomUUID().slice(0, 13).toUpperCase()}` };
  },
  async refund() {
    // Nothing was charged.
  },
};
