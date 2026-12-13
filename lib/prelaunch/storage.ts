import { del, get, list, put } from "@vercel/blob";
import type { AdminAuditRecord, AnalyticsRecord, ProspectRecord, SecurityAttemptRecord } from "./models";
import { recordId } from "./security";

const root = "fs360-prelaunch-v1";

function assertBlobConfigured() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("Secure prelaunch storage is not configured");
  }
}

async function readJson<T>(pathname: string): Promise<T | null> {
  assertBlobConfigured();
  const result = await get(pathname, { access: "private" });
  if (!result || result.statusCode !== 200) return null;
  return (await new Response(result.stream).json()) as T;
}

async function listJson<T>(prefix: string): Promise<T[]> {
  assertBlobConfigured();
  const records: T[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    const batch = await Promise.all(page.blobs.map((blob) => readJson<T>(blob.pathname)));
    for (const value of batch) {
      if (value !== null) records.push(value as T);
    }
    cursor = page.cursor;
  } while (cursor);
  return records;
}

export async function saveProspect(record: ProspectRecord) {
  assertBlobConfigured();
  const pathname = `${root}/${record.productSlug}/prospects/${record.id}.json`;
  await put(pathname, JSON.stringify(record), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: false
  });
  return record;
}

export async function updateProspect(record: ProspectRecord) {
  assertBlobConfigured();
  const pathname = `${root}/${record.productSlug}/prospects/${record.id}--${Date.now()}.json`;
  await put(pathname, JSON.stringify(record), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: false
  });
  return record;
}

export async function getProspect(productSlug: string, id: string) {
  return (await listProspects(productSlug)).find((record) => record.id === id) ?? null;
}

export async function listProspects(productSlug: string) {
  const revisions = await listJson<ProspectRecord>(`${root}/${productSlug}/prospects/`);
  const latest = new Map<string, ProspectRecord>();
  for (const record of revisions) {
    const current = latest.get(record.id);
    if (!current || Date.parse(record.updatedAt) > Date.parse(current.updatedAt)) latest.set(record.id, record);
  }
  return Array.from(latest.values());
}

export async function saveAnalytics(record: AnalyticsRecord) {
  assertBlobConfigured();
  await put(`${root}/${record.productSlug}/events/${record.id}.json`, JSON.stringify(record), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: false
  });
}

export function listAnalytics(productSlug: string) {
  return listJson<AnalyticsRecord>(`${root}/${productSlug}/events/`);
}

export async function checkRateLimit(input: {
  productSlug: string;
  scope: "prospect_submit" | "admin_login";
  fingerprint: string;
  maxAttempts: number;
  windowMs: number;
}) {
  const prefix = `${root}/${input.productSlug}/security/${input.scope}/${input.fingerprint}/`;
  const cutoff = Date.now() - input.windowMs;
  const attempts = await listJson<SecurityAttemptRecord>(prefix);
  if (attempts.filter((attempt) => Date.parse(attempt.createdAt) >= cutoff).length >= input.maxAttempts) return false;
  const attempt: SecurityAttemptRecord = { id: recordId("attempt"), createdAt: new Date().toISOString() };
  await put(`${prefix}${attempt.id}.json`, JSON.stringify(attempt), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: false
  });
  return true;
}

export async function deleteProspect(record: ProspectRecord) {
  assertBlobConfigured();
  const audit: AdminAuditRecord = {
    id: recordId("audit"),
    productSlug: record.productSlug,
    prospectId: record.id,
    action: "delete",
    createdAt: new Date().toISOString(),
    actor: "admin_session"
  };
  await put(`${root}/${record.productSlug}/admin-audit/${audit.id}.json`, JSON.stringify(audit), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: false
  });
  const page = await list({ prefix: `${root}/${record.productSlug}/prospects/${record.id}` });
  if (page.blobs.length) await del(page.blobs.map((blob) => blob.url));
}
