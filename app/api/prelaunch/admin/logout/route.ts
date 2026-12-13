import { NextResponse } from "next/server";
import { adminCookieName } from "@/lib/prelaunch/admin-auth";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookieName, "", { httpOnly: true, expires: new Date(0), path: "/pilote/admin" });
  return response;
}
