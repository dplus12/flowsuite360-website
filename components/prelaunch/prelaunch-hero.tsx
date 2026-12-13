import Image from "next/image";
import Link from "next/link";
import { Download, PlayCircle, ShieldCheck } from "lucide-react";
import type { PrelaunchProduct } from "@/lib/prelaunch/config";

export function PrelaunchHero({ product }: { product: PrelaunchProduct }) {
  return (
    <section className="overflow-hidden bg-[#eef4fa] py-12 sm:py-16">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-black text-amber-800">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> {product.stageLabel}
          </div>
          <p className="mt-6 text-sm font-black uppercase tracking-[.18em] text-[#006cd9]">{product.identity.eyebrow}</p>
          <h1 className="mt-3 text-4xl font-black leading-tight text-[#082c50] sm:text-5xl lg:text-6xl">{product.identity.tagline}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-700">{product.identity.description}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href={`/pilote/${product.slug}/demo`} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#14843b] px-6 py-3 font-black text-white shadow-lg shadow-green-900/10 transition hover:-translate-y-0.5">
              <PlayCircle className="h-5 w-5" /> Essayer la démonstration
            </Link>
            <Link href={`/pilote/${product.slug}/questionnaire`} className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#082c50] px-6 py-3 font-black text-white transition hover:-translate-y-0.5">
              Donner mon avis
            </Link>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-slate-600">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#14843b]" /> Données fictives dans la démo</span>
            <a href={product.assets.offerPdf} download className="inline-flex items-center gap-2 text-[#006cd9] hover:underline"><Download className="h-4 w-4" /> Télécharger l’offre pilote</a>
          </div>
        </div>
        <div className="relative">
          <div className="absolute inset-6 rounded-[2rem] bg-[#006cd9]/15 blur-3xl" />
          <Image src={product.identity.heroImage} alt={`Aperçu de ${product.name}`} width={1600} height={1000} priority className="relative h-auto w-full rounded-3xl border border-white bg-white object-cover shadow-2xl" />
        </div>
      </div>
    </section>
  );
}
