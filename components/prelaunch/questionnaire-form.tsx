"use client";

import { useEffect, useMemo, useState } from "react";
import type { PrelaunchProduct, QuestionnaireField } from "@/lib/prelaunch/config";
import { sourceFromLocation, trackPrelaunchEvent } from "./prelaunch-tracker";

type Answer = string | number | boolean | string[];

export function QuestionnaireForm({ product, mode = "questionnaire" }: { product: PrelaunchProduct; mode?: "questionnaire" | "preinscription" }) {
  const storageKey = `fs360-prelaunch-${product.slug}-${mode}-v${product.questionnaire.version}`;
  const steps = useMemo(() => mode === "preinscription" ? [product.questionnaire.steps[0], product.questionnaire.steps[2]] : product.questionnaire.steps, [mode, product]);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [startedAt] = useState(() => Date.now());
  const [state, setState] = useState<"editing" | "sending" | "done" | "error">("editing");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) {
      try { setAnswers(JSON.parse(saved)); } catch { window.localStorage.removeItem(storageKey); }
    }
    void trackPrelaunchEvent(product.slug, "questionnaire_started");
  }, [product.slug, storageKey]);

  useEffect(() => {
    if (Object.keys(answers).length) window.localStorage.setItem(storageKey, JSON.stringify(answers));
  }, [answers, storageKey]);

  function update(field: QuestionnaireField, value: Answer) {
    setAnswers((current) => ({ ...current, [field.id]: value }));
  }

  function validStep() {
    const missing = (steps[step].fields as QuestionnaireField[]).find((field) => {
      if (!field.required) return false;
      const value = answers[field.id];
      return value === undefined || value === "" || value === false || (Array.isArray(value) && value.length === 0);
    });
    if (missing) setMessage(`Complétez : ${missing.label}`);
    return !missing;
  }

  async function submit() {
    if (!validStep()) return;
    setState("sending");
    setMessage("");
    try {
      const response = await fetch("/api/prelaunch/prospects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          type: mode,
          source: sourceFromLocation(),
          sourceDetail: new URLSearchParams(window.location.search).get("ref") || "",
          startedAt,
          website: "",
          answers
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Enregistrement impossible");
      window.localStorage.removeItem(storageKey);
      setState("done");
      await trackPrelaunchEvent(product.slug, mode === "preinscription" ? "pre_registration_completed" : "questionnaire_completed");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Enregistrement impossible");
    }
  }

  if (state === "done") {
    const shareText = encodeURIComponent(`Je viens de rejoindre le programme pilote ${product.name} de FlowSuite360.`);
    return (
      <div className="rounded-3xl border border-green-200 bg-green-50 p-7 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#14843b] text-2xl text-white">✓</div>
        <h2 className="mt-5 text-2xl font-black text-[#082c50]">Merci, vos réponses ont été enregistrées.</h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-700">FlowSuite360 pourra vous recontacter uniquement dans le cadre du consentement donné. Aucun paiement n’a été demandé.</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <a className="rounded-full bg-[#14843b] px-5 py-3 font-black text-white" href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noreferrer">Partager sur WhatsApp</a>
          <a className="rounded-full border border-slate-300 bg-white px-5 py-3 font-black text-[#082c50]" href={`https://www.facebook.com/dialog/send?link=${encodeURIComponent(window.location.origin + `/pilote/${product.slug}`)}&app_id=291494419107518`} target="_blank" rel="noreferrer">Partager sur Messenger</a>
        </div>
      </div>
    );
  }

  const current = steps[step];
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-8">
      <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-[#14843b] transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
      <p className="mt-4 text-sm font-bold text-[#006cd9]">Étape {step + 1} sur {steps.length}</p>
      <h2 className="mt-1 text-2xl font-black text-[#082c50]">{current.title}</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {(current.fields as QuestionnaireField[]).map((field) => <Field key={field.id} field={field} value={answers[field.id]} onChange={(value) => update(field, value)} />)}
      </div>
      <input className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" />
      {message ? <p className="mt-5 rounded-xl bg-red-50 p-3 font-semibold text-red-700" role="alert">{message}</p> : null}
      <div className="mt-7 flex flex-col-reverse justify-between gap-3 sm:flex-row">
        <button type="button" disabled={step === 0 || state === "sending"} onClick={() => { setMessage(""); setStep((value) => Math.max(0, value - 1)); }} className="min-h-12 rounded-full border border-slate-300 px-5 py-3 font-black text-[#082c50] disabled:opacity-40">Précédent</button>
        {step < steps.length - 1 ? (
          <button type="button" onClick={() => { if (validStep()) { setMessage(""); setStep((value) => value + 1); } }} className="min-h-12 rounded-full bg-[#082c50] px-6 py-3 font-black text-white">Continuer</button>
        ) : (
          <button type="button" disabled={state === "sending"} onClick={() => void submit()} className="min-h-12 rounded-full bg-[#14843b] px-6 py-3 font-black text-white disabled:opacity-60">{state === "sending" ? "Transmission…" : "Transmettre mes réponses"}</button>
        )}
      </div>
    </div>
  );
}

function Field({ field, value, onChange }: { field: QuestionnaireField; value: Answer | undefined; onChange: (value: Answer) => void }) {
  const shared = { id: field.id, name: field.id, required: field.required, className: "mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-[#006cd9] focus:outline-none focus:ring-2 focus:ring-blue-100" };
  if (field.type === "multiselect") {
    const selected = Array.isArray(value) ? value : [];
    return <fieldset className="sm:col-span-2"><legend className="font-black text-[#082c50]">{field.label}{field.required ? " *" : ""}</legend><div className="mt-3 grid gap-2 sm:grid-cols-2">{field.options?.map((option) => <label key={option} className="flex min-h-11 items-center gap-3 rounded-xl border border-slate-200 px-3 py-2"><input type="checkbox" className="h-5 w-5 accent-[#14843b]" checked={selected.includes(option)} onChange={(event) => onChange(event.target.checked ? [...selected, option] : selected.filter((item) => item !== option))} /> {option}</label>)}</div></fieldset>;
  }
  if (field.type === "consent") return <label className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 sm:col-span-2"><input type="checkbox" className="mt-1 h-5 w-5 accent-[#14843b]" checked={value === true} onChange={(event) => onChange(event.target.checked)} /><span className="font-semibold text-slate-800">{field.label}{field.required ? " *" : ""}</span></label>;
  if (field.type === "textarea") return <label className="sm:col-span-2"><span className="font-black text-[#082c50]">{field.label}</span><textarea {...shared} rows={5} maxLength={field.maxLength} value={String(value ?? "")} onChange={(event) => onChange(event.target.value)} /></label>;
  if (field.type === "select") return <label><span className="font-black text-[#082c50]">{field.label}{field.required ? " *" : ""}</span><select {...shared} value={String(value ?? "")} onChange={(event) => onChange(event.target.value)}><option value="">Choisir</option>{field.options?.map((option) => <option key={option}>{option}</option>)}</select></label>;
  return <label><span className="font-black text-[#082c50]">{field.label}{field.required ? " *" : ""}</span><input {...shared} type={field.type} min={field.min} max={field.max} maxLength={field.maxLength} value={String(value ?? "")} onChange={(event) => onChange(field.type === "number" ? Number(event.target.value) : event.target.value)} /></label>;
}
