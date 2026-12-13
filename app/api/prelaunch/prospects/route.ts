import { NextResponse } from "next/server";
import { getPrelaunchProduct } from "@/lib/prelaunch/config";
import type { ProspectRecord } from "@/lib/prelaunch/models";
import { hmac, recordId, requestFingerprint } from "@/lib/prelaunch/security";
import { checkRateLimit, listProspects, saveProspect } from "@/lib/prelaunch/storage";
import { validateProspectPayload, type SubmittedPayload } from "@/lib/prelaunch/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json({ error: "Format invalide" }, { status: 415 });
    }
    const length = Number(request.headers.get("content-length") ?? 0);
    if (length > 32_000) return NextResponse.json({ error: "Formulaire trop volumineux" }, { status: 413 });
    const payload = (await request.json()) as SubmittedPayload;
    const productSlug = typeof payload.productSlug === "string" ? payload.productSlug : "";
    const product = getPrelaunchProduct(productSlug);
    if (!product || product.status !== "active") {
      return NextResponse.json({ error: "Programme indisponible" }, { status: 404 });
    }
    const allowed = await checkRateLimit({
      productSlug,
      scope: "prospect_submit",
      fingerprint: requestFingerprint(request, "prospect_submit"),
      maxAttempts: 8,
      windowMs: 60 * 60 * 1000
    });
    if (!allowed) {
      return NextResponse.json({ error: "Trop de tentatives. Réessayez plus tard." }, { status: 429, headers: { "Retry-After": "3600" } });
    }
    const validated = validateProspectPayload(product, payload);
    const contact = String(validated.answers.contact ?? "");
    const company = String(validated.answers.companyName ?? "");
    const duplicateKey = hmac(`${productSlug}|${company}|${contact}`);
    const existing = (await listProspects(productSlug)).find(
      (item) => item.duplicateKey === duplicateKey && Date.now() - Date.parse(item.createdAt) < 24 * 60 * 60 * 1000
    );
    if (existing) {
      return NextResponse.json({ ok: true, id: existing.id, duplicate: true }, { status: 200 });
    }
    const now = new Date().toISOString();
    const record: ProspectRecord = {
      id: recordId("lead"),
      type: validated.type,
      productSlug,
      createdAt: now,
      updatedAt: now,
      source: validated.source,
      sourceDetail: validated.sourceDetail || undefined,
      questionnaireVersion: product.questionnaire.version,
      answers: validated.answers,
      consent: true,
      status: "nouveau",
      internalNotes: "",
      assignedTo: "",
      duplicateKey
    };
    await saveProspect(record);
    return NextResponse.json({ ok: true, id: record.id }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const code = error instanceof Error ? error.message : "UNKNOWN";
    const validation = code.startsWith("REQUIRED_") || ["SPAM_REJECTED", "INVALID_FORM_SESSION", "INVALID_ANSWERS", "CONSENT_REQUIRED"].includes(code);
    return NextResponse.json(
      { error: validation ? "Vérifiez les champs requis et votre consentement." : "Enregistrement temporairement indisponible." },
      { status: validation ? 400 : 503 }
    );
  }
}
