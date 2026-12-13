import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { getDropDate } from "./drop";
import { submitOrderSchema } from "./order-schema";
import { placeOrder } from "./orders.server";
import { publicDb } from "./public-db.server";

export const getShowcase = createServerFn({ method: "GET" }).handler(async () => {
  const now = new Date();
  const dropDate = getDropDate(now);
  const { data, error } = await publicDb()
    .from("products")
    .select("*")
    .eq("publish_date", dropDate)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: true });
  if (error) throw new Error("Günün seçkisi yüklenemedi");
  return { pieces: data, dropDate, serverNow: now.toISOString() };
});

export const getArchive = createServerFn({ method: "GET" }).handler(async () => {
  const dropDate = getDropDate(new Date());
  const { data, error } = await publicDb()
    .from("products")
    .select("*")
    .lt("publish_date", dropDate)
    .order("publish_date", { ascending: false })
    .order("is_featured", { ascending: false })
    .limit(90);
  if (error) throw new Error("Arşiv yüklenemedi");
  return { pieces: data, dropDate };
});

export const getPiece = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { data: piece, error } = await publicDb()
      .from("products")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error("Parça yüklenemedi");
    if (!piece) throw notFound();
    return { piece, dropDate: getDropDate(new Date()) };
  });

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await publicDb().from("site_settings").select("whatsapp_number").maybeSingle();
  return { whatsappNumber: data?.whatsapp_number ?? "" };
});

export const submitOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => submitOrderSchema.parse(d))
  .handler(async ({ data }) => placeOrder(data));
