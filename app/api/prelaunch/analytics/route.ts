import { NextResponse } from "next/server";
import { getPrelaunchProduct } from "@/lib/prelaunch/config";
import type { AnalyticsEventName } from "@/lib/prelaunch/models";
import { recordId, sourceFrom } from "@/lib/prelaunch/security";
import { saveAnalytics } from "@/lib/prelaunch/storage";

export const runtime = "nodejs";

const events = new Set<AnalyticsEventName>([
  "visit",
  "demo_opened",
  "questionnaire_started",
  "questionnaire_completed",
  "pre_registration_completed"
]);

export async function POST(request: Request) {
  try {
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json({ error: "Format invalide" }, { status: 415 });
    }
    const body = (await request.json()) as Record<string, unknown>;
    const productSlug = typeof body.productSlug === "string" ? body.productSlug : "";
    const event = typeof body.event === "string" ? (body.event as AnalyticsEventName) : null;
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80) : "";
    if (!getPrelaunchProduct(productSlug) || !event || !events.has(event) || sessionId.length < 12) {
      return NextResponse.json({ error: "Événement invalide" }, { status: 400 });
    }
    await saveAnalytics({
      id: recordId("evt"),
      productSlug,
      event,
      sessionId,
      source: sourceFrom(body.source),
      createdAt: new Date().toISOString()
    });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Événement non enregistré" }, { status: 503 });
  }
}
