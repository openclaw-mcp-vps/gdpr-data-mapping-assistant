import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, FileCheck2, Shield, TrendingUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAccessFromCookies } from "@/lib/auth";
import { getPurchaseCount, getRecentScans } from "@/lib/db";

export default async function DashboardPage() {
  const access = await getAccessFromCookies();
  if (!access) {
    redirect("/");
  }

  const recentScans = await getRecentScans(5);
  const purchases = await getPurchaseCount();
  const totalFindings = recentScans.reduce((acc, scan) => acc + scan.summary.piiFieldsDetected, 0);
  const highRisk = recentScans.reduce((acc, scan) => acc + scan.summary.highRiskFindings, 0);

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-6 py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-50">Compliance Dashboard</h1>
          <p className="mt-2 text-slate-300">
            Welcome back, {access.email}. Track scanning activity and risk posture across your services.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button asChild variant="outline">
            <Link href="/reports">View reports</Link>
          </Button>
          <Button asChild>
            <Link href="/scan">Run new scan</Link>
          </Button>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Recent scans</span>
              <Activity className="h-5 w-5 text-sky-300" />
            </div>
            <div className="mt-4 text-3xl font-semibold text-slate-100">{recentScans.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">PII findings</span>
              <FileCheck2 className="h-5 w-5 text-cyan-300" />
            </div>
            <div className="mt-4 text-3xl font-semibold text-slate-100">{totalFindings}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">High-risk findings</span>
              <Shield className="h-5 w-5 text-rose-300" />
            </div>
            <div className="mt-4 text-3xl font-semibold text-rose-300">{highRisk}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Paid workspaces</span>
              <TrendingUp className="h-5 w-5 text-emerald-300" />
            </div>
            <div className="mt-4 text-3xl font-semibold text-slate-100">{purchases}</div>
          </CardContent>
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader>
            <CardTitle>Latest Scan Runs</CardTitle>
            <CardDescription>Recent analysis sessions and their current risk levels.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentScans.length === 0 ? (
              <p className="text-sm text-slate-400">No scans yet. Upload code and schema files to generate your first report.</p>
            ) : (
              recentScans.map((scan) => (
                <div
                  key={scan.id}
                  className="flex flex-col gap-3 rounded-lg border border-slate-800 bg-slate-900/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="font-medium text-slate-100">{scan.projectName}</div>
                    <div className="text-xs text-slate-400">{new Date(scan.createdAt).toLocaleString()}</div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-slate-300">{scan.summary.piiFieldsDetected} findings</span>
                    <Badge variant={scan.summary.overallRisk === "high" ? "danger" : scan.summary.overallRisk === "medium" ? "warning" : "success"}>
                      {scan.summary.overallRisk}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
