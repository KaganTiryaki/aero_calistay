export const consentCookie = "aero_cookie_preferences";
export const consentMaxAge = 60 * 60 * 24 * 180;
export const sectionIds = ["anasayfa", "vizyon", "ekipler", "ekibimiz", "surec", "sss", "iletisim", "aero-frc"] as const;
export type ConsentChoice = "accepted" | "denied";
export type AnalyticsEvent = { type: "page_view" | "apply_click" | "section_view"; target: string };
export function readConsent(value?: string, now = Date.now()): ConsentChoice | null {
  const match = /^v1\.(accepted|denied)\.(\d{13})$/.exec(value ?? "");
  if (!match) return null;
  const issued = Number(match[2]);
  return issued <= now && now - issued < consentMaxAge * 1000 ? match[1] as ConsentChoice : null;
}
