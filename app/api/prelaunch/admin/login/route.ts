import { NextResponse } from "next/server";
import { adminCookieName, createAdminSession, verifyAdminPassword } from "@/lib/prelaunch/admin-auth";
import { isSameOriginRequest, requestFingerprint } from "@/lib/prelaunch/security";
import { checkRateLimit } from "@/lib/prelaunch/storage";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Origine refusée" }, { status: 403 });
  const allowed = await checkRateLimit({
    productSlug: "cargoconnect360",
    scope: "admin_login",
    fingerprint: requestFingerprint(request, "admin_login"),
    maxAttempts: 8,
    windowMs: 15 * 60 * 1000
  }).catch(() => false);
  if (!allowed) return NextResponse.json({ error: "Accès temporairement limité" }, { status: 429, headers: { "Retry-After": "900" } });
  const body = (await request.json().catch(() => ({}))) as { password?: string };
  if (!body.password || !verifyAdminPassword(body.password)) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookieName, createAdminSession(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 8 * 60 * 60
  });
  return response;
}
