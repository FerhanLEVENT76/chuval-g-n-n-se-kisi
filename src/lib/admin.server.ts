import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { checkDailyRules, type ProductInput } from "./product-rules";

export const DEFAULT_ADMIN_PASSWORD = "chuval2026";
const PHOTO_BUCKET = "product-photos";
const TEN_YEARS_S = 60 * 60 * 24 * 365 * 10;

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function readCredentials() {
  const { data, error } = await supabaseAdmin
    .from("admin_credentials")
    .select("password_hash, is_default")
    .maybeSingle();
  if (error || !data) throw new Error("Yönetici bilgileri okunamadı");
  return data;
}

export async function writePasswordHash(hash: string) {
  const { error } = await supabaseAdmin
    .from("admin_credentials")
    .update({ password_hash: hash, is_default: false })
    .eq("id", true);
  if (error) throw new Error("Şifre güncellenemedi");
}

export async function listAllPieces() {
  const { data, error } = await supabaseAdmin
    .from("products")
    .select("*")
    .order("publish_date", { ascending: false })
    .order("is_featured", { ascending: false })
    .limit(500);
  if (error) throw new Error("Parçalar yüklenemedi");
  return data;
}

export async function savePiece(input: ProductInput): Promise<ActionResult> {
  const { data: sameDay, error: readError } = await supabaseAdmin
    .from("products")
    .select("id, is_featured")
    .eq("publish_date", input.publishDate);
  if (readError) return { ok: false, error: "Parça kaydedilemedi" };
  const ruleError = checkDailyRules(sameDay, { id: input.id, isFeatured: input.isFeatured });
  if (ruleError) return { ok: false, error: ruleError };

  const row = {
    name: input.name,
    story: input.story,
    dimensions: input.dimensions,
    material_period: input.materialPeriod,
    condition_note: input.conditionNote,
    price_try: input.priceTry,
    photos: input.photos,
    publish_date: input.publishDate,
    is_featured: input.isFeatured,
  };
  const { error } = input.id
    ? await supabaseAdmin.from("products").update(row).eq("id", input.id)
    : await supabaseAdmin.from("products").insert(row);
  if (error) {
    console.error("savePiece failed", error.message);
    return { ok: false, error: "Parça kaydedilemedi. Aynı gün için 3 parça ve tek Günün Parçası sınırını kontrol edin." };
  }
  return { ok: true };
}

export async function deletePiece(id: string): Promise<ActionResult> {
  const { count } = await supabaseAdmin
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("product_id", id);
  if ((count ?? 0) > 0) return { ok: false, error: "Siparişi bulunan bir parça silinemez." };
  const { error } = await supabaseAdmin.from("products").delete().eq("id", id);
  if (error) return { ok: false, error: "Parça silinemedi" };
  return { ok: true };
}

export async function listOrders() {
  const { data, error } = await supabaseAdmin
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error("Siparişler yüklenemedi");
  return data;
}

export async function shipOrder(orderId: string, trackingNumber: string): Promise<ActionResult> {
  const { data, error } = await supabaseAdmin
    .from("orders")
    .update({ status: "kargoya_verildi", tracking_number: trackingNumber, shipped_at: new Date().toISOString() })
    .eq("id", orderId)
    .select("id");
  if (error || data.length === 0) return { ok: false, error: "Sipariş güncellenemedi" };
  return { ok: true };
}

export async function saveWhatsappNumber(whatsappNumber: string): Promise<ActionResult> {
  const { error } = await supabaseAdmin
    .from("site_settings")
    .update({ whatsapp_number: whatsappNumber })
    .eq("id", true);
  if (error) return { ok: false, error: "Ayar kaydedilemedi" };
  return { ok: true };
}

export async function createPhotoUpload(extension: string) {
  const path = `${crypto.randomUUID()}.${extension}`;
  const { data, error } = await supabaseAdmin.storage.from(PHOTO_BUCKET).createSignedUploadUrl(path);
  if (error) throw new Error("Fotoğraf yüklemesi başlatılamadı");
  return { path: data.path, token: data.token };
}

/** Long-lived view link for an uploaded photo; returns only the path and query so the browser picks the host. */
export async function getPhotoViewPath(path: string) {
  const { data, error } = await supabaseAdmin.storage.from(PHOTO_BUCKET).createSignedUrl(path, TEN_YEARS_S);
  if (error) throw new Error("Fotoğraf bağlantısı oluşturulamadı");
  const url = new URL(data.signedUrl);
  return { pathAndQuery: `${url.pathname}${url.search}` };
}
