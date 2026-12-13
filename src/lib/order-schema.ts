import { z } from "zod";

const required = (label: string, max = 120) =>
  z.string().trim().min(1, `${label} zorunludur`).max(max, `${label} en fazla ${max} karakter olabilir`);

const digits = (v: string) => v.replace(/\D/g, "");

export const buyerSchema = z
  .object({
    fullName: required("Ad-Soyad").refine((v) => v.includes(" "), "Ad ve soyadınızı birlikte yazın"),
    phone: z
      .string()
      .trim()
      .min(1, "Telefon numarası zorunludur")
      .refine((v) => /^(90|0)?[2-5]\d{9}$/.test(digits(v)), "Geçerli bir telefon numarası girin"),
    email: z.string().trim().min(1, "E-posta adresi zorunludur").max(255).email("Geçerli bir e-posta adresi girin"),
    city: required("İl", 60),
    district: required("İlçe", 60),
    neighborhood: required("Mahalle", 80),
    addressLine: required("Açık adres", 400).refine((v) => v.length >= 10, "Açık adresi eksiksiz yazın"),
    invoiceType: z.enum(["bireysel", "kurumsal"]),
    tckn: z.string().trim().max(11),
    taxNumber: z.string().trim().max(11),
    taxOffice: z.string().trim().max(80),
    companyTitle: z.string().trim().max(200),
    returnPolicyAccepted: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.invoiceType === "bireysel") {
      if (!/^[1-9]\d{10}$/.test(v.tckn))
        ctx.addIssue({ code: "custom", path: ["tckn"], message: "TCKN 11 haneli olmalıdır" });
    } else {
      if (!/^\d{10}$/.test(v.taxNumber))
        ctx.addIssue({ code: "custom", path: ["taxNumber"], message: "Vergi numarası 10 haneli olmalıdır" });
      if (!v.taxOffice)
        ctx.addIssue({ code: "custom", path: ["taxOffice"], message: "Vergi dairesi zorunludur" });
      if (!v.companyTitle)
        ctx.addIssue({ code: "custom", path: ["companyTitle"], message: "Şirket ünvanı zorunludur" });
    }
    if (!v.returnPolicyAccepted)
      ctx.addIssue({
        code: "custom",
        path: ["returnPolicyAccepted"],
        message: "Ödemeye geçmek için iade ve kusur koşullarını onaylamalısınız",
      });
  });

export type BuyerInput = z.infer<typeof buyerSchema>;

export const cardSchema = z.object({
  holder: required("Kart üzerindeki isim", 80),
  number: z
    .string()
    .trim()
    .refine((v) => /^\d{16}$/.test(digits(v)), "Kart numarası 16 haneli olmalıdır"),
  expiry: z
    .string()
    .trim()
    .refine((v) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v), "Son kullanma tarihini AA/YY biçiminde girin"),
  cvc: z
    .string()
    .trim()
    .refine((v) => /^\d{3,4}$/.test(v), "Güvenlik kodu 3 veya 4 haneli olmalıdır"),
});

export type CardInput = z.infer<typeof cardSchema>;

export const submitOrderSchema = z.object({
  productId: z.string().uuid(),
  buyer: buyerSchema,
  card: cardSchema,
});

export type FieldErrors = Record<string, string>;

export function collectErrors(issues: readonly { path: PropertyKey[]; message: string }[]): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of issues) {
    const key = String(issue.path[issue.path.length - 1] ?? "form");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
