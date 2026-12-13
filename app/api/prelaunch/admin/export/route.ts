import { isAdminRequest } from "@/lib/prelaunch/admin-auth";
import { listProspects } from "@/lib/prelaunch/storage";

export const runtime = "nodejs";

function csvCell(value: unknown) {
  const text = Array.isArray(value) ? value.join(" | ") : String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  if (!isAdminRequest()) return new Response("Accès refusé", { status: 401 });
  const productSlug = new URL(request.url).searchParams.get("product") ?? "cargoconnect360";
  const format = new URL(request.url).searchParams.get("format") ?? "csv";
  const prospects = await listProspects(productSlug);
  if (format === "json") {
    return Response.json(
      { schemaVersion: "fs360-prelaunch-crmflow-v1", productSlug, exportedAt: new Date().toISOString(), target: "CRMFlow", prospects },
      { headers: { "Content-Disposition": `attachment; filename="${productSlug}-crmflow-migration.json"`, "Cache-Control": "private, no-store" } }
    );
  }
  const headers = ["id", "date", "type", "statut", "source", "entreprise", "contact", "coordonnees", "ville", "pays", "modes", "forfait", "clients_potentiels", "affecte_a", "observations"];
  const rows = prospects.map((item) => [
    item.id,
    item.createdAt,
    item.type,
    item.status,
    item.source,
    item.answers.companyName,
    item.answers.contactName,
    item.answers.contact,
    item.answers.city,
    item.answers.country,
    item.answers.transportModes,
    item.answers.plannedPlan,
    item.answers.potentialCargoFlowClients,
    item.assignedTo,
    item.internalNotes
  ]);
  const csv = `\uFEFF${headers.map(csvCell).join(";")}\n${rows.map((row) => row.map(csvCell).join(";")).join("\n")}`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${productSlug}-prospects.csv"`,
      "Cache-Control": "private, no-store"
    }
  });
}
