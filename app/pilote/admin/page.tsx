import type { Metadata } from "next";
import { AdminCockpit } from "@/components/prelaunch/admin-cockpit";

export const metadata: Metadata = { title: "Administration pré-lancement FlowSuite360", robots: { index: false, follow: false } };

export default function PrelaunchAdminPage() {
  return <div className="min-h-[75vh] bg-slate-100 py-10"><div className="mx-auto max-w-[1500px] px-4 sm:px-6"><AdminCockpit /></div></div>;
}
