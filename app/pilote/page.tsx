import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPublishedPrelaunchProducts } from "@/lib/prelaunch/config";

export const metadata: Metadata = {
  title: "Programmes pilotes FlowSuite360",
  description: "Découvrez les produits FlowSuite360 en préparation et contribuez à leur lancement."
};

export default function PrelaunchCenterPage() {
  const products = getPublishedPrelaunchProducts();
  return <div className="min-h-[70vh] bg-slate-50 py-14"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><p className="text-sm font-black uppercase tracking-[.18em] text-brand">Centre universel de pré-lancement</p><h1 className="mt-3 max-w-3xl text-4xl font-black text-midnight sm:text-5xl">Découvrez, testez et améliorez les futurs produits FlowSuite360.</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">Chaque espace présente clairement l’état du produit, une démonstration fictive et les modalités du programme pilote. Aucun achat n’est proposé avant certification.</p><div className="mt-10 grid gap-6 lg:grid-cols-2">{products.map((product) => <article key={product.slug} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5"><Image src={product.identity.dashboardImage} alt={`Maquette ${product.name}`} width={1600} height={1000} className="aspect-[16/9] w-full object-cover" /><div className="p-6"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-black text-amber-800">{product.stageLabel}</span><span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-800">Pilote ouvert</span></div><h2 className="mt-4 text-3xl font-black text-[#082c50]">{product.name}</h2><p className="mt-3 leading-7 text-slate-600">{product.identity.description}</p><Link href={`/pilote/${product.slug}`} className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[#082c50] px-6 py-3 font-black text-white">Découvrir le programme</Link></div></article>)}</div></div></div>;
}
