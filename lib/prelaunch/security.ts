import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { PrelaunchSource } from "./models";

export function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function hmac(value: string) {
  const secret = process.env.PRELAUNCH_DATA_SECRET;
  if (!secret) throw new Error("PRELAUNCH_DATA_SECRET is required");
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function hashValue(value: string) {
  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

export function recordId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${randomUUID().replaceAll("-", "").slice(0, 16)}`;
}

export function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

export function sourceFrom(value: unknown): PrelaunchSource {
  const allowed: PrelaunchSource[] = ["facebook", "messenger", "whatsapp", "affilie", "autre", "direct"];
  return typeof value === "string" && allowed.includes(value as PrelaunchSource) ? (value as PrelaunchSource) : "direct";
}

export function requestFingerprint(request: Request, scope: string) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const userAgent = request.headers.get("user-agent")?.slice(0, 240) ?? "unknown";
  return hmac(`${scope}|${forwarded}|${userAgent}`);
}

export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  return origin === new URL(request.url).origin;
}
