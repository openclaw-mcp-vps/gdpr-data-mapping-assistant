"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";

import { ComplianceReport } from "@/components/ComplianceReport";
import { DataFlowDiagram } from "@/components/DataFlowDiagram";
import { FileUpload } from "@/components/FileUpload";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import type { ScanResult, UploadedSourceFile } from "@/lib/scanner/types";

export function ScanWorkbench() {
  const [projectName, setProjectName] = useState("Production App");
  const [codeFiles, setCodeFiles] = useState<UploadedSourceFile[]>([]);
  const [schemaFiles, setSchemaFiles] = useState<UploadedSourceFile[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);

  const canStart = useMemo(() => codeFiles.length > 0 || schemaFiles.length > 0, [codeFiles.length, schemaFiles.length]);

  async function runScan() {
    if (!canStart) {
      setError("Upload at least one code or schema file to start the scan.");
      return;
    }

    setError(null);
    setIsScanning(true);
    setResult(null);
    setProgress(8);

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) {
          return prev;
        }
        return prev + Math.max(1, Math.floor((100 - prev) / 10));
      });
    }, 350);

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          projectName,
          codeFiles,
          schemaFiles
        })
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Scan failed");
      }

      const payload = (await response.json()) as ScanResult;
      setResult(payload);
      setProgress(100);
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : "Unexpected scan error");
      setProgress(0);
    } finally {
      clearInterval(timer);
      setIsScanning(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>New GDPR scan</CardTitle>
          <CardDescription>
            Upload source files and schema definitions. The scanner maps PII fields, storage targets, and outbound data transfers.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-md space-y-2">
            <label htmlFor="project-name" className="text-sm font-medium text-slate-200">
              Project name
            </label>
            <Input
              id="project-name"
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              placeholder="CRM Platform"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <FileUpload
              title="Application code"
              description="Upload TypeScript, JavaScript, Python, or backend service code."
              accept=".ts,.tsx,.js,.jsx,.py,.java,.go,.rb,.php,.json,.txt"
              onFilesReady={setCodeFiles}
            />
            <FileUpload
              title="Database schema"
              description="Upload SQL migrations, schema dumps, or DDL snippets."
              accept=".sql,.ddl,.txt,.json"
              onFilesReady={setSchemaFiles}
            />
          </div>

          {isScanning ? (
            <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-900/50 p-4">
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span>Scanning code and schema artifacts</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} />
            </div>
          ) : null}

          {error ? (
            <div className="rounded-lg border border-rose-900/60 bg-rose-950/40 p-3 text-sm text-rose-200">{error}</div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={runScan} disabled={!canStart || isScanning}>
              {isScanning ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Running analysis
                </>
              ) : (
                "Run GDPR scan"
              )}
            </Button>
            <Badge variant="default" className="text-xs">
              Includes static code analysis + schema inference
            </Badge>
            <Link className="text-sm text-slate-300 underline underline-offset-4 hover:text-sky-300" href="/reports">
              Browse saved reports
            </Link>
          </div>
        </CardContent>
      </Card>

      {result ? (
        <div className="space-y-6">
          <Card className="border-emerald-900/50 bg-emerald-950/20">
            <CardContent className="flex items-center gap-3 py-4">
              <ShieldCheck className="h-5 w-5 text-emerald-300" />
              <p className="text-sm text-emerald-100">
                Scan completed. {result.summary.piiFieldsDetected} potential PII fields identified across {result.summary.filesScanned} files.
              </p>
            </CardContent>
          </Card>
          <DataFlowDiagram nodes={result.nodes} edges={result.edges} />
          <ComplianceReport result={result} />
        </div>
      ) : null}
    </div>
  );
}
