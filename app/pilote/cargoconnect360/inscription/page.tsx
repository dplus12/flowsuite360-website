import type { Metadata } from "next";
import { QuestionnaireForm } from "@/components/prelaunch/questionnaire-form";
import { getPrelaunchProduct } from "@/lib/prelaunch/config";

const product = getPrelaunchProduct("cargoconnect360")!;
export const metadata: Metadata = { title: `Préinscription pilote ${product.name}`, description: "Préinscrivez votre entreprise au programme pilote CargoConnect360, sans paiement ni engagement." };

export default function RegistrationPage() {
  return <div className="bg-[#eef4fa] py-12"><div className="mx-auto max-w-4xl px-4 sm:px-6"><span className="rounded-full bg-green-100 px-3 py-1 text-sm font-black text-green-800">Sans paiement · Sans engagement avant disponibilité</span><h1 className="mt-5 text-4xl font-black text-[#082c50]">Préinscription au pilote {product.name}</h1><p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">Manifestez votre intérêt pour tester le produit après sa mise à disposition. L’offre prévoit {product.commercial.pilot.freeDaysAfterAvailability} jours d’abonnement offerts, la configuration, l’importation, la formation et l’assistance au démarrage.</p><div className="mt-8"><QuestionnaireForm product={product} mode="preinscription" /></div></div></div>;
}
