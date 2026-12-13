import { describe, expect, it } from "vitest";
import { getDropDate, getNextDropAt, getPieceState } from "@/lib/drop";

describe("günlük yayın döngüsü (her gün 12:00 Türkiye saati)", () => {
  it("12:00'den önce bir önceki günün seçkisi yayındadır", () => {
    // 11:59 TSİ = 08:59 UTC
    expect(getDropDate(new Date("2026-12-14T08:59:59Z"))).toBe("2026-12-13");
  });

  it("tam 12:00'de yeni günün seçkisi açılır", () => {
    expect(getDropDate(new Date("2026-12-14T09:00:00Z"))).toBe("2026-12-14");
  });

  it("geri sayım bir sonraki 12:00'yi hedefler", () => {
    expect(getNextDropAt(new Date("2026-12-14T08:00:00Z")).toISOString()).toBe("2026-12-14T09:00:00.000Z");
    expect(getNextDropAt(new Date("2026-12-14T09:00:00Z")).toISOString()).toBe("2026-12-15T09:00:00.000Z");
  });

  it("parça durumu: satışta, satıldı, süresi doldu", () => {
    const today = "2026-12-14";
    expect(getPieceState({ status: "available", publish_date: today }, today)).toBe("satista");
    expect(getPieceState({ status: "sold", publish_date: today }, today)).toBe("satildi");
    expect(getPieceState({ status: "available", publish_date: "2026-12-13" }, today)).toBe("suresi_doldu");
    expect(getPieceState({ status: "sold", publish_date: "2026-12-13" }, today)).toBe("satildi");
  });
});
