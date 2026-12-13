export const prospectStatuses = [
  "nouveau",
  "a_contacter",
  "contacte",
  "qualifie",
  "partenaire_pilote",
  "non_retenu",
  "archive"
] as const;

export type ProspectStatus = (typeof prospectStatuses)[number];
export type PrelaunchSource = "facebook" | "messenger" | "whatsapp" | "affilie" | "autre" | "direct";

export type ProspectRecord = {
  id: string;
  type: "questionnaire" | "preinscription";
  productSlug: string;
  createdAt: string;
  updatedAt: string;
  source: PrelaunchSource;
  sourceDetail?: string;
  questionnaireVersion: number;
  answers: Record<string, string | number | boolean | string[]>;
  consent: true;
  status: ProspectStatus;
  internalNotes: string;
  assignedTo: string;
  duplicateKey: string;
};

export type AnalyticsEventName =
  | "visit"
  | "demo_opened"
  | "questionnaire_started"
  | "questionnaire_completed"
  | "pre_registration_completed";

export type AnalyticsRecord = {
  id: string;
  productSlug: string;
  event: AnalyticsEventName;
  createdAt: string;
  sessionId: string;
  source: PrelaunchSource;
};

export type SecurityAttemptRecord = {
  id: string;
  createdAt: string;
};

export type AdminAuditRecord = {
  id: string;
  productSlug: string;
  prospectId: string;
  action: "delete";
  createdAt: string;
  actor: "admin_session";
};
