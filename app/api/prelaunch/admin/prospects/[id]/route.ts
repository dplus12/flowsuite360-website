import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/prelaunch/admin-auth";
import { prospectStatuses } from "@/lib/prelaunch/models";
import { cleanText, isSameOriginRequest } from "@/lib/prelaunch/security";
import { deleteProspect, getProspect, updateProspect } from "@/lib/prelaunch/storage";

export const runtime = "nodejs";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!isAdminRequest()) return NextResponse.json({ error: "Accès refusé" }, { status: 401 });
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Origine refusée" }, { status: 403 });
  const body = (await request.json()) as Record<string, unknown>;
  const productSlug = typeof body.productSlug === "string" ? body.productSlug : "cargoconnect360";
  const record = await getProspect(productSlug, params.id);
  if (!record) return NextResponse.json({ error: "Dossier introuvable" }, { status: 404 });
  const status = typeof body.status === "string" && prospectStatuses.includes(body.status as never) ? body.status : record.status;
  const updated = {
    ...record,
    status: status as typeof record.status,
    internalNotes: cleanText(body.internalNotes, 3000),
    assignedTo: cleanText(body.assignedTo, 120),
    updatedAt: new Date().toISOString()
  };
  await updateProspect(updated);
  return NextResponse.json({ ok: true, prospect: updated }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  if (!isAdminRequest()) return NextResponse.json({ error: "Accès refusé" }, { status: 401 });
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Origine refusée" }, { status: 403 });
  const body = (await request.json().catch(() => ({}))) as { productSlug?: string; confirmId?: string };
  if (body.confirmId !== params.id) return NextResponse.json({ error: "Confirmation requise" }, { status: 400 });
  const productSlug = body.productSlug ?? "cargoconnect360";
  const record = await getProspect(productSlug, params.id);
  if (!record) return NextResponse.json({ error: "Dossier introuvable" }, { status: 404 });
  await deleteProspect(record);
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
