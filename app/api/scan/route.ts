import { randomUUID } from "node:crypto";

import { NextResponse } from "next/server";
import { z } from "zod";

import { saveScanResult } from "@/lib/db";
import { analyzeCodebase } from "@/lib/scanner/code-analyzer";
import { analyzeDatabaseSchemas } from "@/lib/scanner/database-analyzer";
import type { ComplianceGap, DataFlowEdge, PIIFinding, ScanResult } from "@/lib/scanner/types";

const uploadSchema = z.object({
  name: z.string().min(1).max(180),
  content: z.string().min(1)
});

const requestSchema = z.object({
  projectName: z.string().min(1).max(120).default("Unnamed Project"),
  codeFiles: z.array(uploadSchema).default([]),
  schemaFiles: z.array(uploadSchema).default([])
});

function computeRisk(findings: PIIFinding[]) {
  const high = findings.filter((finding) => finding.severity === "high").length;
  const medium = findings.filter((finding) => finding.severity === "medium").length;

  if (high >= 5 || findings.length > 40) {
    return "high" as const;
  }

  if (high >= 1 || medium >= 6 || findings.length > 15) {
    return "medium" as const;
  }

  return "low" as const;
}

function remediationGaps(findings: PIIFinding[], edges: DataFlowEdge[]): ComplianceGap[] {
  const hasExternalTransfer = edges.some((edge) => edge.target === "egress");
  const hasSensitiveData = findings.some((finding) =>
    ["government_id", "financial", "special_category"].includes(finding.category)
  );
  const hasIpOrCookie = findings.some((finding) =>
    ["network_identifier", "online_identifier", "ip_address"].includes(finding.category)
  );

  const gaps: ComplianceGap[] = [];

  if (hasSensitiveData) {
    gaps.push({
      id: "gap-encryption",
      title: "Sensitive identifiers require stronger at-rest controls",
      description:
        "Government or financial identifiers were detected. These fields should be encrypted and isolated with restricted access policies.",
      priority: "high",
      remediation: "Apply field-level encryption, tighten RBAC, and document key rotation policy in your Article 32 controls."
    });
  }

  if (hasExternalTransfer) {
    gaps.push({
      id: "gap-transfers",
      title: "Third-party transfer mapping is incomplete",
      description:
        "Outbound data paths to external providers were detected. GDPR requires clear processor/sub-processor records and transfer safeguards.",
      priority: "high",
      remediation: "Attach SCC/DPA references per destination and include transfer purpose + retention in processing records."
    });
  }

  if (hasIpOrCookie) {
    gaps.push({
      id: "gap-consent",
      title: "Online identifiers should be aligned with consent purpose",
      description:
        "IP addresses or tracking identifiers were detected. Purpose limitation and consent gating should be validated.",
      priority: "medium",
      remediation: "Map identifiers to legal basis, enforce consent-aware collection paths, and set retention windows."
    });
  }

  gaps.push({
    id: "gap-retention",
    title: "Retention policy evidence missing in source artifacts",
    description:
      "The scan cannot confirm automated deletion windows for all detected personal data categories.",
    priority: "medium",
    remediation: "Add retention metadata in schema comments or policy docs and enforce deletion jobs by data category."
  });

  if (findings.length > 20) {
    gaps.push({
      id: "gap-dpia",
      title: "Large personal data footprint suggests DPIA review",
      description:
        "The service handles a broad range of personal data and should undergo a documented risk assessment before major feature launches.",
      priority: "high",
      remediation: "Create or refresh DPIA, include threat scenarios, and assign accountable owners for each mitigation."
    });
  }

  return gaps;
}

export async function POST(request: Request) {
  try {
    const json = (await request.json()) as unknown;
    const parsed = requestSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid request payload",
          details: parsed.error.flatten()
        },
        { status: 400 }
      );
    }

    if (parsed.data.codeFiles.length === 0 && parsed.data.schemaFiles.length === 0) {
      return NextResponse.json({ error: "No files supplied for analysis" }, { status: 400 });
    }

    const code = analyzeCodebase(parsed.data.codeFiles);
    const database = analyzeDatabaseSchemas(parsed.data.schemaFiles);

    const findings = [...code.findings, ...database.findings];
    const edgeMap = new Map<string, DataFlowEdge>();
    for (const edge of [...code.edges, ...database.edges]) {
      edgeMap.set(edge.id, edge);
    }

    const summaryRisk = computeRisk(findings);
    const gaps = remediationGaps(findings, [...edgeMap.values()]);

    const result: ScanResult = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      projectName: parsed.data.projectName,
      findings,
      nodes: code.nodes,
      edges: [...edgeMap.values()],
      gaps,
      summary: {
        filesScanned: parsed.data.codeFiles.length + parsed.data.schemaFiles.length,
        piiFieldsDetected: findings.length,
        highRiskFindings: findings.filter((finding) => finding.severity === "high").length,
        dataStoresDetected: database.tablesDetected,
        overallRisk: summaryRisk
      }
    };

    await saveScanResult(result);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected scan error"
      },
      { status: 500 }
    );
  }
}
