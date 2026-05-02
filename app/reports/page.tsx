import { redirect } from "next/navigation";

import { ReportsExplorer } from "@/components/ReportsExplorer";
import { getAccessFromCookies } from "@/lib/auth";
import { getRecentScans } from "@/lib/db";

export default async function ReportsPage() {
  const access = await getAccessFromCookies();
  if (!access) {
    redirect("/");
  }

  const scans = await getRecentScans(30);

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-6 py-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-50">Compliance Reports</h1>
        <p className="mt-2 max-w-3xl text-slate-300">
          Review historical scan results, inspect mapped data flows, and export remediation-ready GDPR reports.
        </p>
      </header>
      <ReportsExplorer scans={scans} />
    </main>
  );
}
