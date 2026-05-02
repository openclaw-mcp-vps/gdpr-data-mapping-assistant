"use client";

import { jsPDF } from "jspdf";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ScanResult } from "@/lib/scanner/types";

interface ComplianceReportProps {
  result: ScanResult;
}

function riskVariant(risk: ScanResult["summary"]["overallRisk"]) {
  if (risk === "high") {
    return "danger" as const;
  }
  if (risk === "medium") {
    return "warning" as const;
  }
  return "success" as const;
}

export function ComplianceReport({ result }: ComplianceReportProps) {
  const categoryCounts = result.findings.reduce<Record<string, number>>((acc, finding) => {
    acc[finding.category] = (acc[finding.category] ?? 0) + 1;
    return acc;
  }, {});

  const chartData = Object.entries(categoryCounts)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  function exportPdf() {
    const pdf = new jsPDF();
    pdf.setFontSize(18);
    pdf.text("GDPR Compliance Mapping Report", 15, 20);
    pdf.setFontSize(12);
    pdf.text(`Project: ${result.projectName}`, 15, 32);
    pdf.text(`Generated: ${new Date(result.createdAt).toUTCString()}`, 15, 40);
    pdf.text(`Total PII findings: ${result.summary.piiFieldsDetected}`, 15, 48);
    pdf.text(`High risk findings: ${result.summary.highRiskFindings}`, 15, 56);
    pdf.text(`Risk level: ${result.summary.overallRisk.toUpperCase()}`, 15, 64);

    pdf.setFontSize(14);
    pdf.text("Priority remediation actions", 15, 78);
    let row = 88;
    for (const gap of result.gaps.slice(0, 6)) {
      pdf.setFontSize(12);
      pdf.text(`- ${gap.title} [${gap.priority}]`, 15, row);
      row += 8;
      pdf.setFontSize(10);
      pdf.text(gap.remediation, 18, row);
      row += 8;
      if (row > 270) {
        pdf.addPage();
        row = 20;
      }
    }

    pdf.save(`${result.projectName.toLowerCase().replace(/\s+/g, "-")}-gdpr-report.pdf`);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Compliance Report</CardTitle>
            <CardDescription>
              Prioritized findings and remediation plan based on discovered personal data flows.
            </CardDescription>
          </div>
          <Button onClick={exportPdf}>Export PDF</Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
            <div className="text-sm text-slate-400">PII fields detected</div>
            <div className="mt-2 text-3xl font-semibold text-slate-100">{result.summary.piiFieldsDetected}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
            <div className="text-sm text-slate-400">High-risk findings</div>
            <div className="mt-2 text-3xl font-semibold text-rose-300">{result.summary.highRiskFindings}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
            <div className="text-sm text-slate-400">Overall risk</div>
            <div className="mt-2">
              <Badge variant={riskVariant(result.summary.overallRisk)} className="text-sm">
                {result.summary.overallRisk.toUpperCase()}
              </Badge>
            </div>
          </div>
        </div>

        <div className="h-72 rounded-lg border border-slate-800 bg-slate-950/50 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="category" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155", borderRadius: 8 }}
                labelStyle={{ color: "#e2e8f0" }}
              />
              <Legend />
              <Bar dataKey="count" fill="#38bdf8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Recommended actions</h4>
          {result.gaps.map((gap) => (
            <div key={gap.id} className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium text-slate-100">{gap.title}</div>
                <Badge variant={gap.priority === "high" ? "danger" : gap.priority === "medium" ? "warning" : "default"}>
                  {gap.priority}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-slate-300">{gap.description}</p>
              <p className="mt-2 text-sm text-slate-400">Remediation: {gap.remediation}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
