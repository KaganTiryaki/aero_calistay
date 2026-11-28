import type { Metadata } from "next";
import Link from "next/link";
import { operations } from "@/lib/content";
import "./operations.css";

export const metadata: Metadata = { robots: { index: false, follow: false }, title: "AERO Etkinlik Yönetimi" };

export default function OperationsLayout({ children }: { children: React.ReactNode }) {
  return <div className="ops">{children}<footer className="ops-legal-links" aria-label={operations.privacy.navLabel}>
    <Link href={operations.privacy.kvkkHref}>{operations.privacy.kvkkLabel}</Link>
    <Link href={operations.privacy.cookiesHref}>{operations.privacy.cookiesLabel}</Link>
  </footer></div>;
}
