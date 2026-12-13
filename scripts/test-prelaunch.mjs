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
assert.match(prototype, /Aucun message, paiement, compte ou opération réelle/i);
assert.doesNotMatch(prototype, /fetch\s*\(/i);
assert.doesNotMatch(prototype, /XMLHttpRequest/i);
assert.doesNotMatch(prototype, /supabase|stripe|paypal/i);
assert.match(prototype, /CBM/);
assert.match(prototype, /CargoFlow360/);
assert.match(prototype, /exportReport/);

const publicApi = readFileSync(resolve(root, "app/api/prelaunch/prospects/route.ts"), "utf8");
assert.match(publicApi, /validateProspectPayload/);
assert.match(publicApi, /duplicateKey/);
const adminApi = readFileSync(resolve(root, "app/api/prelaunch/admin/data/route.ts"), "utf8");
assert.match(adminApi, /isAdminRequest/);
assert.match(adminApi, /actualRevenueUsd: 0/);

console.log("PRELAUNCH_CONTRACT_TESTS_PASS");
