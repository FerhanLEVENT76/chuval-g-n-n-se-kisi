import { z } from "zod";

export const MAX_PIECES_PER_DAY = 3;
export const MAX_PHOTOS = 5;

const text = (label: string, max: number) =>
  z.string().trim().min(1, `${label} zorunludur`).max(max, `${label} en fazla ${max} karakter olabilir`);

export const productInputSchema = z.object({
  id: z.string().uuid().optional(),
  name: text("Parça adı", 140),
  story: text("Kısa hikâye / açıklama", 2000),
  dimensions: text("Ölçüler", 300),
  materialPeriod: text("Malzeme / dönem", 300),
  conditionNote: text("Kondisyon ve kusur notu", 1500),
  priceTry: z.number().int("Fiyat tam sayı olmalıdır").min(1, "Fiyat zorunludur").max(100_000_000),
  photos: z
    .array(
      z
        .string()
        .trim()
        .max(2000)
        .refine((v) => /^https:\/\/\S+$/.test(v) || /^\/\S+$/.test(v), "Fotoğraf adresi https:// ile başlamalıdır"),
    )
    .min(1, "En az 1 fotoğraf ekleyin")
    .max(MAX_PHOTOS, `En fazla ${MAX_PHOTOS} fotoğraf eklenebilir`),
  publishDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Yayın tarihi zorunludur"),
  isFeatured: z.boolean(),
});

export type ProductInput = z.infer<typeof productInputSchema>;

/**
 * Daily showcase rules: at most 3 pieces per publish date, and only one "Günün Parçası".
 * `sameDay` is every piece already on that date. Returns a Turkish error, or null when allowed.
 */
export function checkDailyRules(
  sameDay: readonly { id: string; is_featured: boolean }[],
  input: { id?: string | undefined; isFeatured: boolean },
): string | null {
  const others = sameDay.filter((p) => p.id !== input.id);
  if (others.length >= MAX_PIECES_PER_DAY)
    return `Bu tarihte zaten ${MAX_PIECES_PER_DAY} parça var. Aynı güne en fazla ${MAX_PIECES_PER_DAY} parça eklenebilir.`;
  if (input.isFeatured && others.some((p) => p.is_featured))
    return "Bu tarihte başka bir parça zaten Günün Parçası olarak işaretli. Önce onun işaretini kaldırın.";
  return null;
}
