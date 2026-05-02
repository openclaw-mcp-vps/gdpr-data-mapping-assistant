export interface UploadedSourceFile {
  name: string;
  content: string;
}

export interface PIIFinding {
  id: string;
  field: string;
  category: string;
  confidence: number;
  source: "code" | "database" | "schema";
  file: string;
  location?: string;
  context: string;
  severity: "low" | "medium" | "high";
}

export interface DataFlowNode {
  id: string;
  label: string;
  type: "entry" | "processor" | "storage" | "egress";
}

export interface DataFlowEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  risk: "low" | "medium" | "high";
}

export interface ComplianceGap {
  id: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high";
  remediation: string;
}

export interface ScanResult {
  id: string;
  createdAt: string;
  projectName: string;
  findings: PIIFinding[];
  nodes: DataFlowNode[];
  edges: DataFlowEdge[];
  gaps: ComplianceGap[];
  summary: {
    filesScanned: number;
    piiFieldsDetected: number;
    highRiskFindings: number;
    dataStoresDetected: number;
    overallRisk: "low" | "medium" | "high";
  };
}
