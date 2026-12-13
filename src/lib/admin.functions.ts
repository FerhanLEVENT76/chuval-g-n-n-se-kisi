import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { digestsMatch, getAdminSession, hashPassword, isAdmin, requireAdmin } from "./admin-session.server";
import {
  DEFAULT_ADMIN_PASSWORD,
  createPhotoUpload,
  deletePiece,
  getPhotoViewPath,
  listAllPieces,
  listOrders,
  readCredentials,
  savePiece,
  saveWhatsappNumber,
  shipOrder,
  writePasswordHash,
} from "./admin.server";
import { productInputSchema } from "./product-rules";

export const getAdminStatus = createServerFn({ method: "GET" }).handler(async () => {
  const authenticated = await isAdmin();
  const credentials = await readCredentials();
  return {
    authenticated,
    // Shown on the sign-in screen only until the owner sets a password of their own.
    defaultPassword: credentials.is_default ? DEFAULT_ADMIN_PASSWORD : null,
  };
});

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ password: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const credentials = await readCredentials();
    if (!digestsMatch(await hashPassword(data.password), credentials.password_hash)) {
      return { ok: false as const };
    }
    const session = await getAdminSession();
    await session.update({ admin: true });
    return { ok: true as const };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const session = await getAdminSession();
  await session.clear();
  return { ok: true as const };
});

export const adminListPieces = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  return listAllPieces();
});

export const adminSavePiece = createServerFn({ method: "POST" })
  .inputValidator((d) => productInputSchema.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    return savePiece(data);
  });

export const adminDeletePiece = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    return deletePiece(data.id);
  });

export const adminListOrders = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  return listOrders();
});

export const adminShipOrder = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ orderId: z.string().uuid(), trackingNumber: z.string().trim().min(3).max(60) }).parse(d),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    return shipOrder(data.orderId, data.trackingNumber);
  });

export const adminSaveSettings = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ whatsappNumber: z.string().trim().regex(/^\+?[0-9 ]{10,20}$/) }).parse(d),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    return saveWhatsappNumber(data.whatsappNumber);
  });

export const adminChangePassword = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ currentPassword: z.string().min(1).max(200), newPassword: z.string().min(8).max(200) }).parse(d),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    const credentials = await readCredentials();
    if (!digestsMatch(await hashPassword(data.currentPassword), credentials.password_hash)) {
      return { ok: false as const, error: "Mevcut şifre hatalı" };
    }
    await writePasswordHash(await hashPassword(data.newPassword));
    return { ok: true as const };
  });

export const adminCreatePhotoUpload = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ extension: z.enum(["jpg", "jpeg", "png", "webp"]) }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    return createPhotoUpload(data.extension);
  });

export const adminGetPhotoViewPath = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ path: z.string().regex(/^[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$/) }).parse(d),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    return getPhotoViewPath(data.path);
  });
