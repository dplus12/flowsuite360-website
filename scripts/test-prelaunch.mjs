import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const config = JSON.parse(readFileSync(resolve(root, "data/prelaunch/cargoconnect360.json"), "utf8"));

assert.equal(config.commercial.authority, "EOS");
assert.deepEqual(config.commercial.plans.map((plan) => [plan.nameFr, plan.monthlyUsd, plan.employees, plan.agencies, plan.collectionPoints, plan.messagesMonthly]), [
  ["Essentiel", 5, 2, 1, 1, 1000],
  ["Pro", 15, 5, 2, 2, 5000],
  ["Plus", 29, 10, 3, 3, 20000],
  ["Entreprise", 59, 15, 5, 5, 75000]
]);
assert.equal(config.commercial.activationAnnualUsd, 1);
assert.equal(config.commercial.cargoFlowIndividualMonthlyUsd, 0);
assert.equal(config.commercial.futureShipmentFeeEnabled, false);
assert.equal(config.commercial.futureQuotaDoublingEnabled, false);
assert.equal(config.commercial.paymentBeforeAvailabilityEnabled, false);

for (const asset of [config.assets.prototype, config.assets.offerPdf, config.identity.heroImage, config.identity.dashboardImage]) {
  assert.ok(existsSync(resolve(root, "public", asset.slice(1))), `Missing asset: ${asset}`);
}

for (const route of [
  "app/pilote/page.tsx",
  "app/pilote/cargoconnect360/page.tsx",
  "app/pilote/cargoconnect360/demo/page.tsx",
  "app/pilote/cargoconnect360/questionnaire/page.tsx",
  "app/pilote/cargoconnect360/inscription/page.tsx",
  "app/pilote/admin/page.tsx"
]) assert.ok(existsSync(resolve(root, route)), `Missing route: ${route}`);

const prototype = readFileSync(resolve(root, "public", config.assets.prototype.slice(1)), "utf8");
assert.match(prototype, /données fictives/i);
assert.match(prototype, /CargoConnect360 — Démonstration entreprise/i);
assert.doesNotMatch(prototype, /fetch\s*\(/i);
assert.doesNotMatch(prototype, /XMLHttpRequest/i);
assert.doesNotMatch(prototype, /supabase|stripe|paypal/i);
assert.match(prototype, /CBM/);
assert.match(prototype, /CargoFlow360/);
assert.match(prototype, /exportReport/);
assert.match(prototype, /const modules=\[\['home','⌂','Accueil'\],\['receive','＋','Enregistrement colis'\],\['groups','▤','Expéditions'\],\['parcels','□','Colis'\],\['clients','♙','Clients'\],\['messages','✉','Communication'\],\['reports','▥','Rapports'\],\['settings','⚙','Gestion agence'\]\]/);
assert.doesNotMatch(prototype, /Administration Centrale|NotifyFlow/i);
assert.doesNotMatch(prototype, /\['cashier'|\['caissier'/i);
assert.match(prototype, /function switchAgency\(/);
assert.match(prototype, /function switchRole\(/);
assert.match(prototype, /roles:\{Responsable:/);
assert.match(prototype, /1\. Identifier le client/);
assert.match(prototype, /2\. Enregistrer le colis/);
assert.match(prototype, /3\. Affecter à un groupe/);
assert.match(prototype, /4\. Préparer l’expédition/);
assert.match(prototype, /function parcelDetail\(/);
assert.match(prototype, /function recordPay\(/);
assert.match(prototype, /function renew\(/);
assert.match(prototype, /Messages individuels et groupés, consommation et relances/);
assert.match(prototype, /function messageDetail\(/);
assert.match(prototype, /function reportData\(/);
assert.match(prototype, /function viewClient\(/);
assert.match(prototype, /function saveAgency\(/);
assert.match(prototype, /function saveStaff\(/);
assert.match(prototype, /function saveRole\(/);

const publicApi = readFileSync(resolve(root, "app/api/prelaunch/prospects/route.ts"), "utf8");
assert.match(publicApi, /validateProspectPayload/);
assert.match(publicApi, /duplicateKey/);
assert.match(publicApi, /checkRateLimit/);
const adminApi = readFileSync(resolve(root, "app/api/prelaunch/admin/data/route.ts"), "utf8");
assert.match(adminApi, /isAdminRequest/);
assert.match(adminApi, /actualRevenueUsd: 0/);
assert.match(adminApi, /events: events\.sort/);
const adminRecordApi = readFileSync(resolve(root, "app/api/prelaunch/admin/prospects/[id]/route.ts"), "utf8");
assert.match(adminRecordApi, /export async function DELETE/);
assert.match(adminRecordApi, /confirmId/);
const adminLoginApi = readFileSync(resolve(root, "app/api/prelaunch/admin/login/route.ts"), "utf8");
assert.match(adminLoginApi, /path: "\/"/);
assert.match(adminLoginApi, /admin_login/);
const adminExportApi = readFileSync(resolve(root, "app/api/prelaunch/admin/export/route.ts"), "utf8");
assert.match(adminExportApi, /fs360-prelaunch-crmflow-v1/);
const storage = readFileSync(resolve(root, "lib/prelaunch/storage.ts"), "utf8");
assert.match(storage, /access: "private"/);
assert.match(storage, /admin-audit/);
assert.match(storage, /checkRateLimit/);
assert.match(storage, /prospects\/\$\{record\.id\}--\$\{Date\.now\(\)\}/);
assert.match(storage, /const latest = new Map/);
const adminCockpit = readFileSync(resolve(root, "components/prelaunch/admin-cockpit.tsx"), "utf8");
assert.match(adminCockpit, /activeMetric === "preRegistrations" \? item\.type === "preinscription"/);
assert.match(adminCockpit, /metricEvents/);
const validation = readFileSync(resolve(root, "lib/prelaunch/validation.ts"), "utf8");
assert.match(validation, /submissionType === "preinscription"/);
assert.match(validation, /product\.questionnaire\.steps\[0\].*product\.questionnaire\.steps\[2\]/s);

console.log("PRELAUNCH_CONTRACT_TESTS_PASS");
