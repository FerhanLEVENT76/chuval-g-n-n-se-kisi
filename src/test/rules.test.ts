import { describe, expect, it } from "vitest";
import { buyerSchema } from "@/lib/order-schema";
import { checkDailyRules } from "@/lib/product-rules";

const buyer = {
  fullName: "Ayşe Yılmaz",
  phone: "0532 111 22 33",
  email: "ayse@example.com",
  city: "İstanbul",
  district: "Kadıköy",
  neighborhood: "Moda",
  addressLine: "Cem Sokak No: 4 Daire: 2",
  invoiceType: "bireysel" as const,
  tckn: "12345678901",
  taxNumber: "",
  taxOffice: "",
  companyTitle: "",
  returnPolicyAccepted: true,
};

const fields = (input: unknown) => {
  const result = buyerSchema.safeParse(input);
  return result.success ? [] : [...new Set(result.error.issues.map((i) => String(i.path[0])))];
};

describe("sipariş formu kuralları", () => {
  it("eksiksiz bireysel sipariş kabul edilir", () => {
    expect(fields(buyer)).toEqual([]);
  });

  it("iade ve kusur onayı işaretlenmeden ödemeye geçilemez", () => {
    expect(fields({ ...buyer, returnPolicyAccepted: false })).toEqual(["returnPolicyAccepted"]);
  });

  it("bireysel faturada 11 haneli TCKN zorunludur", () => {
    expect(fields({ ...buyer, tckn: "1234567890" })).toEqual(["tckn"]);
  });

  it("kurumsal faturada vergi no, vergi dairesi ve şirket ünvanı zorunludur", () => {
    expect(fields({ ...buyer, invoiceType: "kurumsal", tckn: "" })).toEqual([
      "taxNumber",
      "taxOffice",
      "companyTitle",
    ]);
    expect(
      fields({
        ...buyer,
        invoiceType: "kurumsal",
        tckn: "",
        taxNumber: "1234567890",
        taxOffice: "Kadıköy",
        companyTitle: "Yılmaz Antika Ltd. Şti.",
      }),
    ).toEqual([]);
  });

  it("tüm alıcı alanları zorunludur", () => {
    expect(fields({ ...buyer, fullName: "", phone: "", email: "", city: "", district: "", neighborhood: "", addressLine: "" }).sort()).toEqual(
      ["addressLine", "city", "district", "email", "fullName", "neighborhood", "phone"].sort(),
    );
  });
});

describe("günlük vitrin kuralları", () => {
  const day = [
    { id: "a", is_featured: true },
    { id: "b", is_featured: false },
  ];

  it("aynı güne üçüncü parça eklenebilir, dördüncü eklenemez", () => {
    expect(checkDailyRules(day, { isFeatured: false })).toBeNull();
    expect(checkDailyRules([...day, { id: "c", is_featured: false }], { isFeatured: false })).not.toBeNull();
  });

  it("aynı gün yalnızca bir parça Günün Parçası olabilir", () => {
    expect(checkDailyRules(day, { isFeatured: true })).not.toBeNull();
    expect(checkDailyRules(day, { id: "a", isFeatured: true })).toBeNull();
  });

  it("dolu bir gündeki parça düzenlenebilir", () => {
    expect(checkDailyRules([...day, { id: "c", is_featured: false }], { id: "c", isFeatured: false })).toBeNull();
  });
});
