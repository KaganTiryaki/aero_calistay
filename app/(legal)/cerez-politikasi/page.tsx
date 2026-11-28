import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { legal } from "@/lib/content";

export const metadata: Metadata = {
  title: legal.cookies.title,
  description: legal.cookies.description,
  robots: { index: false, follow: true },
};

export default function CookiesPage() {
  return <LegalPage document={legal.cookies} />;
}
