"use client";

import { useMemo, useState } from "react";

import { ComplianceReport } from "@/components/ComplianceReport";
import { DataFlowDiagram } from "@/components/DataFlowDiagram";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { ScanResult } from "@/lib/scanner/types";

interface ReportsExplorerProps {
  scans: ScanResult[];
}

export function ReportsExplorer({ scans }: ReportsExplorerProps) {
  const [selectedId, setSelectedId] = useState(scans[0]?.id ?? "");

  const selectedScan = useMemo(
    () => scans.find((scan) => scan.id === selectedId) ?? scans[0] ?? null,
    [scans, selectedId]
  );

  if (scans.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-slate-400">
          No scan reports yet. Run your first scan from the scan workspace.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <Card className="h-fit">
        <CardContent className="space-y-3 p-4">
          {scans.map((scan) => (
            <button
              type="button"
              key={scan.id}
              className={`w-full rounded-lg border p-3 text-left transition ${
                scan.id === selectedScan?.id
                  ? "border-sky-400/70 bg-sky-500/10"
                  : "border-slate-800 bg-slate-900/50 hover:border-slate-600"
              }`}
              onClick={() => setSelectedId(scan.id)}
            >
              <div className="text-sm font-medium text-slate-100">{scan.projectName}</div>
              <div className="mt-1 text-xs text-slate-400">{new Date(scan.createdAt).toLocaleString()}</div>
              <div className="mt-2 flex items-center gap-2">
                <Badge variant={scan.summary.overallRisk === "high" ? "danger" : scan.summary.overallRisk === "medium" ? "warning" : "success"}>
                  {scan.summary.overallRisk}
                </Badge>
                <span className="text-xs text-slate-400">{scan.summary.piiFieldsDetected} findings</span>
              </div>
            </button>
          ))}
        </CardContent>
      </Card>

      {selectedScan ? (
        <div className="space-y-6">
          <DataFlowDiagram nodes={selectedScan.nodes} edges={selectedScan.edges} />
          <ComplianceReport result={selectedScan} />
        </div>
      ) : null}
    </div>
  );
}
