import { promises as fs } from "node:fs";
import path from "node:path";

import type { ScanResult } from "@/lib/scanner/types";

const dataDir = path.join(process.cwd(), "data");
const scansFile = path.join(dataDir, "scans.json");
const purchasesFile = path.join(dataDir, "purchases.json");

interface PurchaseRecord {
  id: string;
  email: string;
  source: string;
  purchasedAt: string;
}

async function ensureFile(filePath: string, defaultData: string) {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, defaultData, "utf-8");
  }
}

async function readJson<T>(filePath: string, defaultValue: T): Promise<T> {
  await ensureFile(filePath, JSON.stringify(defaultValue, null, 2));
  const content = await fs.readFile(filePath, "utf-8");
  return JSON.parse(content) as T;
}

async function writeJson<T>(filePath: string, value: T): Promise<void> {
  await ensureFile(filePath, JSON.stringify(value, null, 2));
  await fs.writeFile(filePath, JSON.stringify(value, null, 2), "utf-8");
}

export async function saveScanResult(scan: ScanResult) {
  const scans = await readJson<ScanResult[]>(scansFile, []);
  scans.unshift(scan);
  await writeJson(scansFile, scans.slice(0, 200));
}

export async function getRecentScans(limit = 10) {
  const scans = await readJson<ScanResult[]>(scansFile, []);
  return scans.slice(0, limit);
}

export async function getScanById(id: string) {
  const scans = await readJson<ScanResult[]>(scansFile, []);
  return scans.find((scan) => scan.id === id) ?? null;
}

export async function recordPurchase(entry: PurchaseRecord) {
  const records = await readJson<PurchaseRecord[]>(purchasesFile, []);
  const exists = records.some((record) => record.id === entry.id || record.email === entry.email);

  if (!exists) {
    records.unshift(entry);
    await writeJson(purchasesFile, records.slice(0, 500));
  }
}

export async function hasPurchase(email: string) {
  const records = await readJson<PurchaseRecord[]>(purchasesFile, []);
  const normalized = email.trim().toLowerCase();
  return records.some((record) => record.email.trim().toLowerCase() === normalized);
}

export async function getPurchaseCount() {
  const records = await readJson<PurchaseRecord[]>(purchasesFile, []);
  return records.length;
}
