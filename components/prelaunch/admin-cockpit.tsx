"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Prospect = {
  id: string;
  type: string;
  createdAt: string;
  source: string;
  status: string;
  assignedTo: string;
  internalNotes: string;
  answers: Record<string, string | number | boolean | string[]>;
};

type Payload = {
  metrics: Record<string, number>;
  prospects: Prospect[];
  events: Array<{ id: string; event: string; createdAt: string; source: string }>;
  integrations: Record<string, string>;
};

const metricLabels: Record<string, string> = {
  visitors: "Visiteurs",
  demo_opened: "Ouvertures de la démo",
  questionnaire_started: "Questionnaires commencés",
  questionnaire_completed: "Questionnaires terminés",
  preRegistrations: "Préinscriptions",
  interestedCompanies: "Entreprises intéressées",
  confirmedPilotPartners: "Partenaires pilotes confirmés",
  monthlySubscriptionProjectionUsd: "Projection abonnements / mois (USD)",
  annualActivationProjectionUsd: "Projection activations annuelles (USD)",
  actualRevenueUsd: "Revenus réellement encaissés (USD)"
};

export function AdminCockpit() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [data, setData] = useState<Payload | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("tous");
  const [source, setSource] = useState("toutes");
  const [sort, setSort] = useState("recent");
  const [activeMetric, setActiveMetric] = useState("");
  const [selected, setSelected] = useState<Prospect | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const response = await fetch("/api/prelaunch/admin/data?product=cargoconnect360", { cache: "no-store" });
    if (response.status === 401) { setAuthenticated(false); return; }
    if (!response.ok) { setError("Le registre sécurisé est temporairement indisponible."); return; }
    const payload = await response.json();
    setData(payload);
    setAuthenticated(true);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function login() {
    setError("");
    const response = await fetch("/api/prelaunch/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (!response.ok) { setError("Mot de passe incorrect."); return; }
    setPassword("");
    await load();
  }

  const filtered = useMemo(() => {
    const normalized = query.toLowerCase();
    const rows = (data?.prospects ?? []).filter((item) => {
      const haystack = [item.id, item.type, item.source, item.status, item.answers.companyName, item.answers.contactName, item.answers.contact, item.answers.city, item.answers.country].join(" ").toLowerCase();
      const metricMatch = activeMetric === "preRegistrations" ? item.type === "preinscription"
        : activeMetric === "interestedCompanies" ? /^(Oui|Peut-être)/.test(String(item.answers.pilotInterest ?? ""))
        : activeMetric === "confirmedPilotPartners" ? item.status === "partenaire_pilote"
        : activeMetric === "monthlySubscriptionProjectionUsd" ? !["", "Aucun"].includes(String(item.answers.plannedPlan ?? ""))
        : activeMetric === "annualActivationProjectionUsd" ? Number(item.answers.potentialCargoFlowClients ?? 0) > 0
        : activeMetric === "actualRevenueUsd" ? false
        : true;
      return metricMatch && (!normalized || haystack.includes(normalized)) && (status === "tous" || item.status === status) && (source === "toutes" || item.source === source);
    });
    return rows.sort((a, b) => sort === "ancien" ? a.createdAt.localeCompare(b.createdAt) : sort === "entreprise" ? String(a.answers.companyName ?? "").localeCompare(String(b.answers.companyName ?? "")) : b.createdAt.localeCompare(a.createdAt));
  }, [activeMetric, data, query, sort, source, status]);

  const eventName = activeMetric === "visitors" ? "visit"
    : ["demo_opened", "questionnaire_started", "questionnaire_completed"].includes(activeMetric) ? activeMetric
    : "";
  const metricEvents = eventName ? (data?.events ?? []).filter((event) => event.event === eventName) : [];

  async function save(record: Prospect) {
    const response = await fetch(`/api/prelaunch/admin/prospects/${record.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productSlug: "cargoconnect360", status: record.status, assignedTo: record.assignedTo, internalNotes: record.internalNotes }) });
    if (!response.ok) { setError("Modification non enregistrée."); return; }
    setSelected(null);
    await load();
  }

  async function remove(record: Prospect) {
    if (!window.confirm(`Supprimer définitivement le dossier ${record.id} ? Une trace d'audit sans coordonnées sera conservée.`)) return;
    const response = await fetch(`/api/prelaunch/admin/prospects/${record.id}`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productSlug: "cargoconnect360", confirmId: record.id }) });
    if (!response.ok) { setError("Suppression non effectuée."); return; }
    setSelected(null);
    await load();
  }

  if (authenticated === null) return <p className="p-10 text-center font-semibold">Chargement du cockpit…</p>;
  if (!authenticated) return <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl"><h1 className="text-2xl font-black text-[#082c50]">Cockpit de pré-lancement</h1><p className="mt-2 text-slate-600">Accès réservé aux administrateurs autorisés.</p><label className="mt-6 block font-bold">Mot de passe<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void login(); }} className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 px-3" /></label>{error ? <p className="mt-3 text-red-700">{error}</p> : null}<button onClick={() => void login()} className="mt-5 min-h-12 w-full rounded-full bg-[#082c50] px-5 py-3 font-black text-white">Se connecter</button></div>;

  return <div className="space-y-7">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="font-black uppercase tracking-[.16em] text-[#006cd9]">Administration autorisée</p><h1 className="text-3xl font-black text-[#082c50]">Cockpit CargoConnect360</h1></div><div className="flex flex-wrap gap-2"><a href="/api/prelaunch/admin/export?product=cargoconnect360" className="rounded-full border border-slate-300 bg-white px-4 py-2 font-bold text-[#082c50]">Exporter CSV</a><a href="/api/prelaunch/admin/export?product=cargoconnect360&format=json" className="rounded-full border border-slate-300 bg-white px-4 py-2 font-bold text-[#082c50]">Export CRMFlow</a><button onClick={async () => { await fetch("/api/prelaunch/admin/logout", { method: "POST" }); setAuthenticated(false); }} className="rounded-full bg-slate-800 px-4 py-2 font-bold text-white">Déconnexion</button></div></div>
    {error ? <p className="rounded-xl bg-red-50 p-3 text-red-700">{error}</p> : null}
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{Object.entries(data?.metrics ?? {}).filter(([key]) => metricLabels[key]).map(([key, value]) => <button key={key} onClick={() => { setActiveMetric(key); setQuery(""); setStatus("tous"); setSource("toutes"); document.getElementById("dossiers")?.scrollIntoView(); }} className={`rounded-2xl border p-4 text-left shadow-sm ${activeMetric === key ? "ring-2 ring-[#006cd9]" : ""} ${key === "actualRevenueUsd" ? "border-green-300 bg-green-50" : key.includes("Projection") || key.includes("Potential") ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white"}`}><span className="text-sm font-bold text-slate-600">{metricLabels[key]}</span><b className="mt-2 block text-3xl text-[#082c50]">{value.toLocaleString("fr-FR")}</b>{key.includes("Projection") || key.includes("Potential") ? <small className="font-bold text-amber-700">Projection, non encaissée</small> : null}</button>)}</section>
    <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-xl font-black text-[#082c50]">État des autorités universelles</h2><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{Object.entries(data?.integrations ?? {}).map(([name, value]) => <div key={name} className="rounded-xl bg-slate-50 p-3"><b>{name}</b><p className="mt-1 break-words text-sm text-slate-600">{value}</p></div>)}</div></section>
    <section id="dossiers" className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end"><div><h2 className="text-xl font-black text-[#082c50]">{activeMetric ? metricLabels[activeMetric] : "Dossiers prospects"}</h2><p className="text-sm text-slate-600">{eventName ? metricEvents.length : filtered.length} résultat(s)</p></div><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4"><input aria-label="Rechercher" placeholder="Entreprise, contact, ville…" value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-11 rounded-xl border border-slate-300 px-3" /><select aria-label="Statut" value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-11 rounded-xl border border-slate-300 px-3"><option value="tous">Tous les statuts</option>{["nouveau", "a_contacter", "contacte", "qualifie", "partenaire_pilote", "non_retenu", "archive"].map((value) => <option key={value}>{value}</option>)}</select><select aria-label="Source" value={source} onChange={(event) => setSource(event.target.value)} className="min-h-11 rounded-xl border border-slate-300 px-3"><option value="toutes">Toutes les sources</option>{["direct", "facebook", "messenger", "whatsapp", "affilie", "autre"].map((value) => <option key={value}>{value}</option>)}</select><select aria-label="Tri" value={sort} onChange={(event) => setSort(event.target.value)} className="min-h-11 rounded-xl border border-slate-300 px-3"><option value="recent">Plus récents</option><option value="ancien">Plus anciens</option><option value="entreprise">Entreprise A–Z</option></select></div></div>{eventName ? <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-slate-100 text-[#082c50]"><tr><th className="p-3">Événement</th><th className="p-3">Date</th><th className="p-3">Source</th><th className="p-3">Identifiant</th></tr></thead><tbody>{metricEvents.map((event) => <tr key={event.id} className="border-b border-slate-100"><td className="p-3 font-bold">{event.event}</td><td className="p-3">{new Date(event.createdAt).toLocaleString("fr-FR")}</td><td className="p-3">{event.source}</td><td className="p-3 font-mono text-xs">{event.id}</td></tr>)}</tbody></table></div> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-slate-100 text-[#082c50]"><tr><th className="p-3">Entreprise</th><th className="p-3">Contact</th><th className="p-3">Ville / pays</th><th className="p-3">Source</th><th className="p-3">Forfait</th><th className="p-3">Statut</th><th className="p-3">Action</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id} className="border-b border-slate-100"><td className="p-3 font-bold">{String(item.answers.companyName ?? "—")}</td><td className="p-3">{String(item.answers.contactName ?? "—")}<br /><span className="text-slate-500">{String(item.answers.contact ?? "")}</span></td><td className="p-3">{String(item.answers.city ?? "—")} / {String(item.answers.country ?? "—")}</td><td className="p-3">{item.source}</td><td className="p-3">{String(item.answers.plannedPlan ?? "—")}</td><td className="p-3"><span className="rounded-full bg-blue-50 px-2 py-1 font-bold text-blue-800">{item.status}</span></td><td className="p-3"><button onClick={() => setSelected({ ...item })} className="rounded-full bg-[#082c50] px-3 py-2 font-bold text-white">Ouvrir</button></td></tr>)}</tbody></table></div>}</section>
    {selected ? <div className="fixed inset-0 z-[80] overflow-y-auto bg-slate-950/60 p-4" role="dialog" aria-modal="true"><div className="mx-auto my-8 max-w-3xl rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><p className="text-sm font-bold text-[#006cd9]">{selected.id}</p><h2 className="text-2xl font-black text-[#082c50]">{String(selected.answers.companyName ?? "Dossier prospect")}</h2></div><button onClick={() => setSelected(null)} className="rounded-full border border-slate-300 px-3 py-2 font-bold">Fermer</button></div><dl className="mt-5 grid gap-3 sm:grid-cols-2">{Object.entries(selected.answers).map(([key, value]) => <div key={key} className="rounded-xl bg-slate-50 p-3"><dt className="text-xs font-black uppercase text-slate-500">{key}</dt><dd className="mt-1 break-words font-semibold">{Array.isArray(value) ? value.join(", ") : String(value)}</dd></div>)}</dl><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="font-bold">Statut<select value={selected.status} onChange={(event) => setSelected({ ...selected, status: event.target.value })} className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 px-3">{["nouveau", "a_contacter", "contacte", "qualifie", "partenaire_pilote", "non_retenu", "archive"].map((value) => <option key={value}>{value}</option>)}</select></label><label className="font-bold">Responsable<input value={selected.assignedTo} onChange={(event) => setSelected({ ...selected, assignedTo: event.target.value })} className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 px-3" /></label><label className="font-bold sm:col-span-2">Observations internes<textarea rows={5} value={selected.internalNotes} onChange={(event) => setSelected({ ...selected, internalNotes: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-300 p-3" /></label></div><div className="mt-5 flex flex-wrap gap-3"><button onClick={() => void save(selected)} className="min-h-12 rounded-full bg-[#14843b] px-6 py-3 font-black text-white">Enregistrer le dossier</button><button onClick={() => void remove(selected)} className="min-h-12 rounded-full border border-red-300 bg-red-50 px-6 py-3 font-black text-red-800">Supprimer le dossier</button></div></div></div> : null}
  </div>;
}
