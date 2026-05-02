import Link from "next/link";
import { ArrowRight, CheckCircle2, Database, FileSearch, ShieldAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PurchaseUnlock } from "@/components/PurchaseUnlock";

const faqs = [
  {
    question: "How does the scanner identify personal data?",
    answer:
      "It combines static code pattern analysis, schema parsing, and keyword/regex detection to flag probable personal data fields and data paths."
  },
  {
    question: "Can engineering teams use this before a GDPR audit?",
    answer:
      "Yes. Teams use the generated map to prepare Article 30 records, validate processing inventories, and identify missing safeguards before audits."
  },
  {
    question: "Do we need to connect production databases?",
    answer:
      "No. You can upload migration files, DDL exports, and code repositories. The first version is non-invasive and does not require direct DB credentials."
  },
  {
    question: "What does the $15/month plan include?",
    answer:
      "Unlimited scans, risk-scored compliance reports, PDF export, and dashboard access for one product team workspace."
  }
];

export default function HomePage() {
  return (
    <main>
      <section className="border-b border-slate-800/80">
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-16 lg:flex-row lg:items-center lg:py-24">
          <div className="flex-1 space-y-6">
            <Badge>Built for CTOs handling EU personal data</Badge>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-slate-50 sm:text-5xl lg:text-6xl">
              Automatically map personal data flows for GDPR.
            </h1>
            <p className="max-w-2xl text-lg text-slate-300">
              Scan codebases and database schemas to identify where personal data is collected, transformed, stored, and transferred.
              Generate compliance-ready flow maps before regulators ask for them.
            </p>
            <div className="rounded-xl border border-rose-900/60 bg-rose-950/20 p-4 text-sm text-rose-100">
              GDPR enforcement penalties now average around €25M. Manual data inventories are too slow for modern release cycles.
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <a href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK} target="_blank" rel="noreferrer">
                  Buy Access - $15/month
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/dashboard">Open dashboard</Link>
              </Button>
            </div>
          </div>
          <div className="flex-1">
            <Card className="overflow-hidden">
              <CardContent className="space-y-5 p-6">
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                  <div className="text-xs uppercase tracking-wide text-slate-400">Detected PII</div>
                  <div className="mt-2 text-2xl font-semibold text-sky-300">217 fields across 34 services</div>
                </div>
                <div className="grid gap-3">
                  <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3 text-sm text-slate-300">
                    <span className="font-medium text-slate-100">Collection</span>: Marketing form and onboarding API ingest names, emails, and phone numbers.
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3 text-sm text-slate-300">
                    <span className="font-medium text-slate-100">Storage</span>: User profile table retains raw identifiers with 2-year retention.
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3 text-sm text-slate-300">
                    <span className="font-medium text-slate-100">Transfer</span>: Segment webhook exports profile events to external analytics.
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 py-14 md:grid-cols-3">
        <Card>
          <CardContent className="space-y-3 p-6">
            <FileSearch className="h-6 w-6 text-sky-300" />
            <h2 className="text-xl font-semibold text-slate-100">Code-Level Discovery</h2>
            <p className="text-sm text-slate-300">
              Detect personal data in controllers, forms, DTOs, and API clients by parsing identifiers and literal patterns.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 p-6">
            <Database className="h-6 w-6 text-cyan-300" />
            <h2 className="text-xl font-semibold text-slate-100">Schema Mapping</h2>
            <p className="text-sm text-slate-300">
              Inspect DDL and migration files to locate sensitive columns and understand where personal records are persisted.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 p-6">
            <ShieldAlert className="h-6 w-6 text-amber-300" />
            <h2 className="text-xl font-semibold text-slate-100">Risk Prioritization</h2>
            <p className="text-sm text-slate-300">
              Receive high/medium/low findings and remediation actions to close compliance gaps with engineering-friendly steps.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="border-y border-slate-800/80 bg-slate-900/30">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-3xl font-semibold text-slate-50">Pricing</h2>
          <p className="mt-3 max-w-2xl text-slate-300">
            One plan focused on fast deployment for legal-compliance teams in product engineering organizations.
          </p>
          <div className="mt-8 max-w-xl rounded-2xl border border-slate-700 bg-slate-950/70 p-8">
            <div className="text-sm text-slate-400">Starter</div>
            <div className="mt-2 text-4xl font-semibold text-slate-50">$15<span className="text-xl text-slate-300">/month</span></div>
            <ul className="mt-6 space-y-3 text-sm text-slate-200">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" />
                Unlimited repository and schema scans
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" />
                Data-flow graph with risk annotations
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" />
                Compliance report with PDF export
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" />
                Cookie-based paid access gating
              </li>
            </ul>
            <Button asChild className="mt-8 w-full" size="lg">
              <a href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK} target="_blank" rel="noreferrer">
                Start Paid Access
              </a>
            </Button>
            <PurchaseUnlock />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-semibold text-slate-50">Frequently Asked Questions</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {faqs.map((faq) => (
            <Card key={faq.question}>
              <CardContent className="space-y-2 p-6">
                <h3 className="text-base font-semibold text-slate-100">{faq.question}</h3>
                <p className="text-sm text-slate-300">{faq.answer}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
