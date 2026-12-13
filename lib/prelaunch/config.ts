import cargoConnect360 from "@/data/prelaunch/cargoconnect360.json";

export type ProductStatus = "draft" | "active" | "suspended" | "archived";
export type FieldType = "text" | "number" | "select" | "multiselect" | "textarea" | "consent";

export type QuestionnaireField = {
  id: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  maxLength?: number;
  min?: number;
  max?: number;
};

export type PrelaunchProduct = typeof cargoConnect360 & { status: ProductStatus };

const products: Record<string, PrelaunchProduct> = {
  [cargoConnect360.slug]: cargoConnect360 as PrelaunchProduct
};

export function getPrelaunchProduct(slug: string): PrelaunchProduct | null {
  return products[slug] ?? null;
}

export function getPublishedPrelaunchProducts() {
  return Object.values(products).filter((product) => product.status === "active");
}

export function getQuestionnaireFields(product: PrelaunchProduct): QuestionnaireField[] {
  return product.questionnaire.steps.flatMap((step) => step.fields as QuestionnaireField[]);
}

export function planByName(product: PrelaunchProduct, name: unknown) {
  return product.commercial.plans.find((plan) => plan.nameFr === name);
}
