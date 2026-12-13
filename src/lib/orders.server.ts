import type { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { getDropDate } from "./drop";
import type { submitOrderSchema } from "./order-schema";
import { getPaymentProvider } from "./payment/index.server";

export type OrderSummary = {
  orderNumber: string;
  productName: string;
  priceTry: number;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  invoice: string;
  status: string;
  createdAt: string;
};

export type SubmitOrderResult =
  | { ok: true; order: OrderSummary }
  | { ok: false; reason: "unavailable" | "payment_failed" | "error"; message: string };

const SOLD_MESSAGE = "Bu parça az önce satıldı veya yayın süresi doldu. Ödemeniz alınmadı.";

// Flow: confirm the piece is still on sale -> charge -> record the order and close the stock
// in one database step. If recording fails after a charge, the charge is refunded.
export async function placeOrder(input: z.infer<typeof submitOrderSchema>): Promise<SubmitOrderResult> {
  const { buyer, card, productId } = input;
  const { data: piece } = await supabaseAdmin
    .from("products")
    .select("id, name, price_try, status, publish_date")
    .eq("id", productId)
    .maybeSingle();
  if (!piece || piece.status !== "available" || piece.publish_date !== getDropDate(new Date())) {
    return { ok: false, reason: "unavailable", message: SOLD_MESSAGE };
  }

  const provider = getPaymentProvider();
  const fullAddress = `${buyer.addressLine}, ${buyer.neighborhood} Mah., ${buyer.district} / ${buyer.city}`;
  const charge = await provider.charge({
    amountTry: piece.price_try,
    description: piece.name,
    buyer: { fullName: buyer.fullName, email: buyer.email, phone: buyer.phone, city: buyer.city, address: fullAddress },
    card,
  });
  if (!charge.ok) return { ok: false, reason: "payment_failed", message: charge.message };

  const corporate = buyer.invoiceType === "kurumsal";
  const { data: order, error } = await supabaseAdmin.rpc("place_order", {
    p_product_id: piece.id,
    p_full_name: buyer.fullName,
    p_phone: buyer.phone,
    p_email: buyer.email,
    p_city: buyer.city,
    p_district: buyer.district,
    p_neighborhood: buyer.neighborhood,
    p_address_line: buyer.addressLine,
    p_invoice_type: buyer.invoiceType,
    // The generated types mark these as text; unused invoice fields are stored empty.
    p_tckn: corporate ? "" : buyer.tckn,
    p_tax_number: corporate ? buyer.taxNumber : "",
    p_tax_office: corporate ? buyer.taxOffice : "",
    p_company_title: corporate ? buyer.companyTitle : "",
    p_payment_provider: provider.id,
    p_payment_reference: charge.reference,
  });
  if (error || !order) {
    await provider.refund(charge.reference);
    if (error?.message.includes("PRODUCT_UNAVAILABLE")) {
      return { ok: false, reason: "unavailable", message: SOLD_MESSAGE };
    }
    console.error("place_order failed", error?.message);
    return { ok: false, reason: "error", message: "Sipariş kaydedilemedi. Ödemeniz alınmadı, lütfen tekrar deneyin." };
  }

  return {
    ok: true,
    order: {
      orderNumber: order.order_number,
      productName: order.product_name,
      priceTry: order.price_try,
      fullName: order.full_name,
      email: order.email,
      phone: order.phone,
      address: fullAddress,
      invoice: corporate
        ? `Kurumsal — ${buyer.companyTitle} · VKN ${buyer.taxNumber} · ${buyer.taxOffice} V.D.`
        : `Bireysel — TCKN ${buyer.tckn}`,
      status: order.status,
      createdAt: order.created_at,
    },
  };
}
