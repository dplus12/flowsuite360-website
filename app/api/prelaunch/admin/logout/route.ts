import { NextResponse } from "next/server";
import { adminCookieName } from "@/lib/prelaunch/admin-auth";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Origine refusée" }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookieName, "", { httpOnly: true, expires: new Date(0), path: "/" });
  return response;
}
