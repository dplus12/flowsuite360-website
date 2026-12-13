import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { safeEqual } from "./security";

export const adminCookieName = "fs360_prelaunch_admin";

function sign(value: string) {
  const secret = process.env.PRELAUNCH_SESSION_SECRET;
  if (!secret) throw new Error("PRELAUNCH_SESSION_SECRET is required");
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function createAdminSession() {
  const expires = Date.now() + 8 * 60 * 60 * 1000;
  const value = String(expires);
  return `${value}.${sign(value)}`;
}

export function verifyAdminSession(raw?: string) {
  if (!raw) return false;
  const [expires, signature] = raw.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  return safeEqual(signature, sign(expires));
}

export function isAdminRequest() {
  return verifyAdminSession(cookies().get(adminCookieName)?.value);
}

export function verifyAdminPassword(password: string) {
  const expected = process.env.PRELAUNCH_ADMIN_PASSWORD;
  return Boolean(expected && safeEqual(password, expected));
}
