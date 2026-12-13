import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/prelaunch/admin-auth";
import { getPrelaunchProduct, planByName } from "@/lib/prelaunch/config";
import { listAnalytics, listProspects } from "@/lib/prelaunch/storage";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isAdminRequest()) return NextResponse.json({ error: "Accès refusé" }, { status: 401 });
  const productSlug = new URL(request.url).searchParams.get("product") ?? "cargoconnect360";
  const product = getPrelaunchProduct(productSlug);
  if (!product) return NextResponse.json({ error: "Produit inconnu" }, { status: 404 });
  const [prospects, events] = await Promise.all([listProspects(productSlug), listAnalytics(productSlug)]);
  const visitors = new Set(events.filter((event) => event.event === "visit").map((event) => event.sessionId)).size;
  const monthlyPotential = prospects.reduce((sum, prospect) => {
    const plan = planByName(product, prospect.answers.plannedPlan);
    return sum + (plan?.monthlyUsd ?? 0);
  }, 0);
  const activationPotential = prospects.reduce((sum, prospect) => sum + Number(prospect.answers.potentialCargoFlowClients ?? 0), 0);
  const counts = Object.fromEntries(
    ["demo_opened", "questionnaire_started", "questionnaire_completed", "pre_registration_completed"].map((name) => [
      name,
      events.filter((event) => event.event === name).length
    ])
  );
  return NextResponse.json(
    {
      metrics: {
        visitors,
        ...counts,
        preRegistrations: prospects.filter((item) => item.type === "preinscription").length,
        interestedCompanies: prospects.filter((item) => String(item.answers.pilotInterest ?? "").startsWith("Oui") || String(item.answers.pilotInterest ?? "").startsWith("Peut-être")).length,
        confirmedPilotPartners: prospects.filter((item) => item.status === "partenaire_pilote").length,
        monthlySubscriptionProjectionUsd: monthlyPotential,
        annualActivationProjectionUsd: activationPotential * product.commercial.activationAnnualUsd,
        actualRevenueUsd: 0
      },
      prospects: prospects.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      events: events.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      integrations: {
        EOS: product.commercial.snapshotStatus,
        Kernel: "not_connected_preview",
        CRMFlow: "temporary_secure_blob_registry",
        ASA: "source_attribution_ready_not_connected"
      }
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
