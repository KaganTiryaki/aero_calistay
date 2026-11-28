import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { legal } from "@/lib/content";

export const metadata: Metadata = {
  title: legal.kvkk.title,
  description: legal.kvkk.description,
  robots: { index: false, follow: true },
};

export default function KvkkPage() {
  return <LegalPage document={legal.kvkk} />;
}
