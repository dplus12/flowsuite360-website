import type { Metadata } from "next";
import { QuestionnaireForm } from "@/components/prelaunch/questionnaire-form";
import { getPrelaunchProduct } from "@/lib/prelaunch/config";

const product = getPrelaunchProduct("cargoconnect360")!;
export const metadata: Metadata = { title: `Questionnaire partenaire ${product.name}`, description: "Partagez les besoins de votre entreprise et contribuez au programme pilote CargoConnect360." };

export default function QuestionnairePage() {
  return <div className="bg-[#eef4fa] py-12"><div className="mx-auto max-w-4xl px-4 sm:px-6"><p className="font-black uppercase tracking-[.16em] text-[#006cd9]">Questionnaire partenaire · 3–5 minutes</p><h1 className="mt-2 text-4xl font-black text-[#082c50]">Aidez-nous à adapter {product.name} à vos opérations.</h1><p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">Vos réponses sont conservées en cours sur cet appareil, puis enregistrées dans un registre privé après votre consentement. Ne renseignez aucune donnée de vos propres clients.</p><div className="mt-8"><QuestionnaireForm product={product} /></div></div></div>;
}
