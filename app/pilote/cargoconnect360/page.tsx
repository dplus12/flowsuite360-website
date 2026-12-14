import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PrelaunchHero } from "@/components/prelaunch/prelaunch-hero";
import { PrelaunchTracker } from "@/components/prelaunch/prelaunch-tracker";
import { getPrelaunchProduct } from "@/lib/prelaunch/config";

const product = getPrelaunchProduct("cargoconnect360")!;

export const metadata: Metadata = {
  title: `${product.name} — Programme pilote FlowSuite360`,
  description: product.identity.description,
  openGraph: {
    title: `${product.name} — ${product.identity.tagline}`,
    description: `${product.stageLabel}. Démonstration fictive et inscription au programme pilote.`,
    type: "website",
    url: `/pilote/${product.slug}`,
    images: [{ url: product.identity.heroImage, width: 1600, height: 1000, alt: product.name }]
  },
  twitter: { card: "summary_large_image", title: product.name, description: product.identity.tagline, images: [product.identity.heroImage] }
};

export default function CargoConnect360PrelaunchPage() {
  return <>
    <PrelaunchTracker productSlug={product.slug} />
    <PrelaunchHero product={product} />
    <section className="bg-white py-14"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{product.features.map((feature, index) => <article key={feature.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5"><span className="text-sm font-black text-[#006cd9]">0{index + 1}</span><h2 className="mt-2 text-xl font-black text-[#082c50]">{feature.title}</h2><p className="mt-2 leading-7 text-slate-600">{feature.text}</p></article>)}</div></div></section>
    <section className="bg-[#082c50] py-14 text-white"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end"><div><p className="font-black uppercase tracking-[.16em] text-blue-300">Référence commerciale EOS</p><h2 className="mt-2 text-3xl font-black">Des forfaits simples, sans paiement aujourd’hui.</h2></div><p className="max-w-xl text-blue-100">Les valeurs ci-dessous sont un instantané de référence pour la Preview. EOS reste l’unique autorité de publication commerciale.</p></div><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{product.commercial.plans.map((plan) => <article key={plan.code} className="rounded-2xl bg-white p-5 text-slate-900"><h3 className="text-xl font-black text-[#082c50]">{plan.nameFr} <span className="text-sm font-semibold text-slate-500">/ {plan.nameEn}</span></h3><p className="mt-3 text-4xl font-black text-[#006cd9]">{plan.monthlyUsd} $<span className="text-sm font-semibold text-slate-500"> / mois</span></p><ul className="mt-5 space-y-2 text-sm font-semibold"><li>{plan.employees} employés</li><li>{plan.agencies} agence(s)</li><li>{plan.collectionPoints} point(s) de collecte</li><li>{plan.messagesMonthly.toLocaleString("fr-FR")} messages / mois</li></ul></article>)}</div><p className="mt-6 text-sm text-blue-100">Activation annuelle : {product.commercial.activationAnnualUsd} USD par relation client-entreprise. {product.companionName} reste gratuit pour les particuliers. Les frais futurs de {product.commercial.futureShipmentFeeUsd} USD par envoi et le doublement futur des quotas sont désactivés.</p></div></section>
    <section className="bg-slate-50 py-14"><div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8"><Image src={product.identity.dashboardImage} alt={`Tableau de bord fictif ${product.name}`} width={1600} height={1000} className="rounded-3xl border border-slate-200 bg-white shadow-xl" /><div><p className="font-black uppercase tracking-[.16em] text-[#006cd9]">Prototype interactif entreprise</p><h2 className="mt-2 text-3xl font-black text-[#082c50]">Testez un parcours simple, de la réception à la remise.</h2><p className="mt-4 text-lg leading-8 text-slate-600">Établissements, clients, réception et dimensions, expéditions, paiements déclarés, communications, rapports et vue CargoFlow360 séparée.</p><p className="mt-4 rounded-xl border-l-4 border-amber-500 bg-amber-50 p-4 text-sm font-semibold text-amber-900">Le prototype utilise uniquement des données fictives et n’accède à aucun paiement, message ou dossier d’entreprise réel.</p><div className="mt-6 flex flex-col gap-3 sm:flex-row"><Link href={`/pilote/${product.slug}/demo`} className="rounded-full bg-[#14843b] px-6 py-3 text-center font-black text-white">Ouvrir la démonstration</Link><Link href={`/pilote/${product.slug}/questionnaire`} className="rounded-full border border-slate-300 bg-white px-6 py-3 text-center font-black text-[#082c50]">Répondre au questionnaire</Link></div></div></div></section>
    <section className="bg-white py-14"><div className="mx-auto max-w-4xl px-4 text-center sm:px-6"><p className="font-black uppercase tracking-[.16em] text-[#14843b]">Offre partenaires pilotes</p><h2 className="mt-2 text-3xl font-black text-[#082c50]">30 jours offerts après la mise à disposition.</h2><p className="mt-4 text-lg leading-8 text-slate-600">{product.commercial.pilot.includes.join(" · ")}. Aucun paiement ni engagement avant disponibilité du logiciel.</p><Link href={`/pilote/${product.slug}/inscription`} className="mt-7 inline-flex min-h-12 items-center rounded-full bg-[#082c50] px-7 py-3 font-black text-white">Se préinscrire au pilote</Link></div></section>
  </>;
}
