import { parse } from "sql-parser";

import {
  dedupeFindings,
  detectPIIFromContent,
  detectPIIFromFieldName
} from "@/lib/scanner/pii-detector";
import type { DataFlowEdge, PIIFinding, UploadedSourceFile } from "@/lib/scanner/types";

interface TableInfo {
  table: string;
  columns: string[];
}

function extractTablesFromSql(schema: string): TableInfo[] {
  const tables: TableInfo[] = [];
  const createTableRegex = /create\s+table\s+([\w."]+)\s*\(([\s\S]*?)\);/gi;

  for (const match of schema.matchAll(createTableRegex)) {
    const tableName = match[1].replaceAll('"', "").trim();
    const columnsSection = match[2];
    const columns = columnsSection
      .split(",")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((line) => line.split(/\s+/)[0].replaceAll('"', ""))
      .filter((name) => !["primary", "foreign", "unique", "constraint", "check"].includes(name.toLowerCase()));

    tables.push({
      table: tableName,
      columns
    });
  }

  return tables;
}

function parseBestEffort(schema: string) {
  try {
    parse(schema);
    return true;
  } catch {
    return false;
  }
}

export interface DatabaseAnalysisResult {
  findings: PIIFinding[];
  edges: DataFlowEdge[];
  tablesDetected: number;
}

export function analyzeDatabaseSchemas(files: UploadedSourceFile[]): DatabaseAnalysisResult {
  const findings: PIIFinding[] = [];
  const edges: DataFlowEdge[] = [];
  let tablesDetected = 0;

  for (const file of files) {
    findings.push(...detectPIIFromContent(file.content, file.name, "schema"));

    const parsed = parseBestEffort(file.content);
    const tables = extractTablesFromSql(file.content);
    tablesDetected += tables.length;

    for (const table of tables) {
      for (const column of table.columns) {
        findings.push(
          ...detectPIIFromFieldName(
            column,
            file.name,
            "database",
            `Schema field in table ${table.table}`
          )
        );
      }

      edges.push({
        id: `${file.name}-${table.table}-storage`,
        source: "processing",
        target: "storage",
        label: `Writes into ${table.table}${parsed ? " (parsed)" : ""}`,
        risk: "medium"
      });
    }

    const hasThirdPartyExports = /(replica|warehouse|etl|copy\s+to|s3|bigquery|snowflake|segment|hubspot)/i.test(
      file.content
    );

    if (hasThirdPartyExports) {
      edges.push({
        id: `${file.name}-warehouse-export`,
        source: "storage",
        target: "egress",
        label: `Schema indicates downstream export (${file.name})`,
        risk: "high"
      });
    }
  }

  return {
    findings: dedupeFindings(findings),
    edges,
    tablesDetected
  };
}
