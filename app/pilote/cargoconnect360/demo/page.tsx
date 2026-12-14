import type { Metadata } from "next";
import { PrelaunchTracker } from "@/components/prelaunch/prelaunch-tracker";
import { getPrelaunchProduct } from "@/lib/prelaunch/config";

const product = getPrelaunchProduct("cargoconnect360")!;

export const metadata: Metadata = { title: `Démonstration ${product.name}`, description: "Prototype interactif isolé utilisant exclusivement des données fictives." };

export default function CargoConnect360DemoPage() {
  return <div className="bg-[#eef4fa] py-8"><PrelaunchTracker productSlug={product.slug} event="demo_opened" /><div className="mx-auto max-w-[1320px] px-3 sm:px-5"><div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900"><b>Prototype de pré-lancement — données fictives uniquement.</b> Aucun accès à une entreprise réelle, aucun paiement et aucun message réel. Les actions simulées restent uniquement dans ce navigateur de démonstration.</div><iframe title={`Prototype interactif ${product.name}`} src={product.assets.prototype} className="h-[82vh] min-h-[680px] w-full rounded-2xl border border-slate-300 bg-white shadow-xl" sandbox="allow-scripts allow-same-origin allow-downloads allow-forms allow-modals" referrerPolicy="no-referrer" /></div></div>;
}
