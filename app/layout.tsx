import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Mono, Geist } from "next/font/google";

import "@/app/globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"]
});

export const metadata: Metadata = {
  title: "GDPR Data Mapping Assistant | Automated Personal Data Flow Discovery",
  description:
    "Automatically scan codebases and database schemas to map personal data collection, processing, storage, and transfer for GDPR compliance.",
  keywords: [
    "GDPR compliance",
    "data mapping",
    "PII discovery",
    "data flow mapping",
    "privacy engineering",
    "DPIA"
  ],
  openGraph: {
    title: "GDPR Data Mapping Assistant",
    description:
      "Map personal data flows in minutes. Detect PII in code and schemas, visualize processing paths, and export compliance-ready reports.",
    type: "website",
    url: "https://gdpr-data-mapping-assistant.example",
    siteName: "GDPR Data Mapping Assistant"
  },
  twitter: {
    card: "summary_large_image",
    title: "GDPR Data Mapping Assistant",
    description:
      "Automated personal data discovery for engineering and compliance teams handling EU user data."
  },
  alternates: {
    canonical: "/"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("dark", "font-sans", geist.variable)}>
      <body className={`${geist.variable} ${mono.variable} min-h-screen bg-[#0d1117] text-slate-100`}>
        {children}
      </body>
    </html>
  );
}
