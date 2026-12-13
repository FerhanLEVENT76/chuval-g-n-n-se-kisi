// Payment provider contract. The checkout only talks to this interface, so the simulated
// provider can be swapped for İyzico or PayTR by adding a module that implements it and
// selecting it in ./index.server.ts.
export type ChargeRequest = {
  amountTry: number;
  description: string;
  buyer: { fullName: string; email: string; phone: string; city: string; address: string };
  card: { holder: string; number: string; expiry: string; cvc: string };
};

export type ChargeResult =
  | { ok: true; reference: string }
  | { ok: false; message: string };

export interface PaymentProvider {
  readonly id: string;
  charge(request: ChargeRequest): Promise<ChargeResult>;
  /** Returns the money when the order could not be recorded after a successful charge. */
  refund(reference: string): Promise<void>;
}
