import type { PrelaunchProduct, QuestionnaireField } from "./config";
import { cleanText, sourceFrom } from "./security";

export type SubmittedPayload = {
  productSlug?: unknown;
  type?: unknown;
  source?: unknown;
  sourceDetail?: unknown;
  startedAt?: unknown;
  website?: unknown;
  answers?: unknown;
};

function normalizeField(field: QuestionnaireField, raw: unknown) {
  if (field.type === "consent") return raw === true;
  if (field.type === "number") {
    const value = Number(raw);
    if (!Number.isFinite(value)) return "";
    return Math.min(field.max ?? value, Math.max(field.min ?? value, value));
  }
  if (field.type === "multiselect") {
    if (!Array.isArray(raw)) return [];
    const allowed = new Set(field.options ?? []);
    return raw.filter((value): value is string => typeof value === "string" && allowed.has(value)).slice(0, 20);
  }
  const value = cleanText(raw, field.maxLength ?? 300);
  if (field.options?.length && !field.options.includes(value)) return "";
  return value;
}

export function validateProspectPayload(product: PrelaunchProduct, payload: SubmittedPayload) {
  if (payload.website) throw new Error("SPAM_REJECTED");
  const startedAt = Number(payload.startedAt);
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < 2500 || Date.now() - startedAt > 7 * 24 * 60 * 60 * 1000) {
    throw new Error("INVALID_FORM_SESSION");
  }
  if (!payload.answers || typeof payload.answers !== "object" || Array.isArray(payload.answers)) {
    throw new Error("INVALID_ANSWERS");
  }
  const input = payload.answers as Record<string, unknown>;
  const answers: Record<string, string | number | boolean | string[]> = {};
  const submissionType = payload.type === "preinscription" ? "preinscription" : "questionnaire";
  const steps = submissionType === "preinscription"
    ? [product.questionnaire.steps[0], product.questionnaire.steps[2]]
    : product.questionnaire.steps;
  const fields = steps.flatMap((step) => step.fields as QuestionnaireField[]);
  for (const field of fields) {
    const value = normalizeField(field, input[field.id]);
    const empty = value === "" || value === false || (Array.isArray(value) && value.length === 0);
    if (field.required && empty) throw new Error(`REQUIRED_${field.id}`);
    if (!empty) answers[field.id] = value;
  }
  if (answers.consent !== true) throw new Error("CONSENT_REQUIRED");
  return {
    answers,
    source: sourceFrom(payload.source),
    sourceDetail: cleanText(payload.sourceDetail, 120),
    type: submissionType
  } as const;
}
