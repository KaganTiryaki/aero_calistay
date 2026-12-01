"use client";
import { analytics } from "@/lib/content";
export function CookieSettingsButton() {
  return <button type="button" className="underline underline-offset-4 hover:text-brand-turq" onClick={() => window.dispatchEvent(new Event("aero:cookie-preferences"))}>{analytics.consent.settings}</button>;
}
