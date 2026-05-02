import { parse } from "@typescript-eslint/parser";

import {
  dedupeFindings,
  detectPIIFromContent,
  detectPIIFromFieldName
} from "@/lib/scanner/pii-detector";
import type { DataFlowEdge, DataFlowNode, PIIFinding, UploadedSourceFile } from "@/lib/scanner/types";

interface AstNode {
  type?: string;
  name?: string;
  loc?: {
    start: {
      line: number;
      column: number;
    };
  };
  value?: string;
  key?: {
    name?: string;
  };
  [key: string]: unknown;
}

function walkAst(node: AstNode, visitor: (node: AstNode) => void) {
  visitor(node);
  for (const key of Object.keys(node)) {
    const value = node[key];
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item && typeof item === "object") {
          walkAst(item as AstNode, visitor);
        }
      }
    } else if (value && typeof value === "object" && "type" in (value as object)) {
      walkAst(value as AstNode, visitor);
    }
  }
}

function inferDataFlows(content: string, fileName: string): DataFlowEdge[] {
  const edges: DataFlowEdge[] = [];

  const capturesRequest = /req\.(body|query|params)|request\.(body|json)|formData\(|cookies\(/i.test(content);
  const hasTransform = /(normalize|hash|encrypt|mask|sanitize|validate)\w*/i.test(content);
  const persistsData = /(insert\s+into|update\s+\w+\s+set|save\(|create\(|db\.query|execute\(|collection\()/i.test(
    content
  );
  const sharesExternally = /(fetch\(|axios\.|webhook|sendgrid|mailgun|segment|mixpanel|amplitude)/i.test(content);

  if (capturesRequest && persistsData) {
    edges.push({
      id: `${fileName}-ingest-storage`,
      source: "collection",
      target: "storage",
      label: `Request payload stored (${fileName})`,
      risk: hasTransform ? "medium" : "high"
    });
  }

  if (capturesRequest && sharesExternally) {
    edges.push({
      id: `${fileName}-ingest-egress`,
      source: "collection",
      target: "egress",
      label: `Request data sent to third parties (${fileName})`,
      risk: "high"
    });
  }

  if (persistsData && sharesExternally) {
    edges.push({
      id: `${fileName}-storage-egress`,
      source: "storage",
      target: "egress",
      label: `Stored data exported (${fileName})`,
      risk: "medium"
    });
  }

  return edges;
}

export interface CodeAnalysisResult {
  findings: PIIFinding[];
  edges: DataFlowEdge[];
  nodes: DataFlowNode[];
}

export function analyzeCodebase(files: UploadedSourceFile[]): CodeAnalysisResult {
  const findings: PIIFinding[] = [];
  const edges: DataFlowEdge[] = [];

  for (const file of files) {
    findings.push(...detectPIIFromContent(file.content, file.name, "code"));

    try {
      const ast = parse(file.content, {
        ecmaVersion: "latest",
        sourceType: "module",
        loc: true,
        range: true
      }) as unknown as AstNode;

      walkAst(ast, (node) => {
        if (node.type === "Identifier" && typeof node.name === "string") {
          findings.push(
            ...detectPIIFromFieldName(
              node.name,
              file.name,
              "code",
              "Identifier name indicates personal data",
              node.loc ? `${node.loc.start.line}:${node.loc.start.column}` : undefined
            )
          );
        }

        if (node.type === "Property" && node.key && typeof node.key.name === "string") {
          findings.push(
            ...detectPIIFromFieldName(
              node.key.name,
              file.name,
              "code",
              "Object property indicates personal data",
              node.loc ? `${node.loc.start.line}:${node.loc.start.column}` : undefined
            )
          );
        }
      });
    } catch {
      // Non-TS/JS files still benefit from regex findings.
    }

    edges.push(...inferDataFlows(file.content, file.name));
  }

  const nodes: DataFlowNode[] = [
    { id: "collection", label: "Collection Layer", type: "entry" },
    { id: "processing", label: "Processing Layer", type: "processor" },
    { id: "storage", label: "Storage Layer", type: "storage" },
    { id: "egress", label: "External Transfers", type: "egress" }
  ];

  const flowEdgeIds = new Set(edges.map((edge) => edge.id));
  if (!flowEdgeIds.has("collection-processing")) {
    edges.unshift({
      id: "collection-processing",
      source: "collection",
      target: "processing",
      label: "Application intake",
      risk: "medium"
    });
  }

  if (!flowEdgeIds.has("processing-storage")) {
    edges.unshift({
      id: "processing-storage",
      source: "processing",
      target: "storage",
      label: "Persistence operations",
      risk: "medium"
    });
  }

  return {
    findings: dedupeFindings(findings),
    edges,
    nodes
  };
}
