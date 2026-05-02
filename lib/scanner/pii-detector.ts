import type { PIIFinding } from "@/lib/scanner/types";

interface PiiPattern {
  category: string;
  regex: RegExp;
  severity: "low" | "medium" | "high";
  confidence: number;
}

const piiPatterns: PiiPattern[] = [
  {
    category: "email",
    regex: /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi,
    severity: "high",
    confidence: 0.95
  },
  {
    category: "phone",
    regex: /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)\d{3,4}[\s.-]?\d{3,4}/g,
    severity: "high",
    confidence: 0.82
  },
  {
    category: "ip_address",
    regex: /\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b/g,
    severity: "medium",
    confidence: 0.72
  },
  {
    category: "iban",
    regex: /\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/g,
    severity: "high",
    confidence: 0.88
  },
  {
    category: "credit_card",
    regex: /\b(?:\d[ -]*?){13,19}\b/g,
    severity: "high",
    confidence: 0.78
  }
];

const piiFieldKeywords: Record<string, { category: string; severity: "low" | "medium" | "high"; confidence: number }> = {
  email: { category: "email", severity: "high", confidence: 0.9 },
  phone: { category: "phone", severity: "high", confidence: 0.85 },
  firstname: { category: "name", severity: "medium", confidence: 0.83 },
  lastname: { category: "name", severity: "medium", confidence: 0.83 },
  fullname: { category: "name", severity: "medium", confidence: 0.84 },
  birthdate: { category: "date_of_birth", severity: "high", confidence: 0.91 },
  dob: { category: "date_of_birth", severity: "high", confidence: 0.88 },
  ssn: { category: "government_id", severity: "high", confidence: 0.95 },
  passport: { category: "government_id", severity: "high", confidence: 0.9 },
  nationalid: { category: "government_id", severity: "high", confidence: 0.9 },
  taxid: { category: "government_id", severity: "high", confidence: 0.87 },
  address: { category: "address", severity: "high", confidence: 0.82 },
  postcode: { category: "address", severity: "medium", confidence: 0.75 },
  zipcode: { category: "address", severity: "medium", confidence: 0.75 },
  city: { category: "address", severity: "low", confidence: 0.64 },
  country: { category: "address", severity: "low", confidence: 0.62 },
  ip: { category: "network_identifier", severity: "medium", confidence: 0.77 },
  cookie: { category: "online_identifier", severity: "medium", confidence: 0.72 },
  deviceid: { category: "online_identifier", severity: "high", confidence: 0.84 },
  biometric: { category: "special_category", severity: "high", confidence: 0.96 },
  health: { category: "special_category", severity: "high", confidence: 0.9 },
  salary: { category: "financial", severity: "high", confidence: 0.86 },
  iban: { category: "financial", severity: "high", confidence: 0.9 },
  cardnumber: { category: "financial", severity: "high", confidence: 0.9 }
};

function normalizeKey(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function buildFinding(params: {
  field: string;
  category: string;
  confidence: number;
  source: "code" | "database" | "schema";
  file: string;
  context: string;
  severity: "low" | "medium" | "high";
  location?: string;
}): PIIFinding {
  return {
    id: `${params.file}:${params.field}:${params.category}:${Math.random().toString(36).slice(2, 8)}`,
    field: params.field,
    category: params.category,
    confidence: params.confidence,
    source: params.source,
    file: params.file,
    location: params.location,
    context: params.context,
    severity: params.severity
  };
}

export function detectPIIFromFieldName(fieldName: string, file: string, source: "code" | "database" | "schema", context: string, location?: string): PIIFinding[] {
  const normalized = normalizeKey(fieldName);

  const matches = Object.entries(piiFieldKeywords)
    .filter(([keyword]) => normalized.includes(keyword))
    .map(([keyword, descriptor]) =>
      buildFinding({
        field: fieldName,
        category: descriptor.category,
        confidence: descriptor.confidence,
        source,
        file,
        location,
        context: `${context} (keyword match: ${keyword})`,
        severity: descriptor.severity
      })
    );

  return matches;
}

export function detectPIIFromContent(content: string, file: string, source: "code" | "database" | "schema"): PIIFinding[] {
  const findings: PIIFinding[] = [];

  for (const pattern of piiPatterns) {
    const matches = content.match(pattern.regex);
    if (!matches) {
      continue;
    }

    for (const match of matches.slice(0, 20)) {
      findings.push(
        buildFinding({
          field: match,
          category: pattern.category,
          confidence: pattern.confidence,
          source,
          file,
          context: "Literal value detected in source text",
          severity: pattern.severity
        })
      );
    }
  }

  return findings;
}

export function dedupeFindings(findings: PIIFinding[]) {
  const seen = new Set<string>();

  return findings.filter((finding) => {
    const key = `${finding.file}:${finding.field}:${finding.category}:${finding.location ?? "na"}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}
