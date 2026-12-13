export const TEST_CARDS = {
  success: { holder: "TEST ALICI", number: "4242 4242 4242 4242", expiry: "12/30", cvc: "123" },
  failure: { holder: "TEST ALICI", number: "4000 0000 0000 0002", expiry: "12/30", cvc: "123" },
} as const;
