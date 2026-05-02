import { redirect } from "next/navigation";

import { ScanWorkbench } from "@/components/ScanWorkbench";
import { getAccessFromCookies } from "@/lib/auth";

export default async function ScanPage() {
  const access = await getAccessFromCookies();
  if (!access) {
    redirect("/");
  }

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-6 py-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-50">Scan Workspace</h1>
        <p className="mt-2 max-w-3xl text-slate-300">
          Upload application and schema artifacts to build a GDPR data map. The scanner highlights collection points,
          storage locations, and high-risk transfer paths.
        </p>
      </header>
      <ScanWorkbench />
    </main>
  );
}
