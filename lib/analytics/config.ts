export const consentCookie = "aero_cookie_preferences";
export const consentMaxAge = 60 * 60 * 24 * 180;
export const consentVersion = "v2";
export const sectionIds = ["anasayfa", "vizyon", "ekipler", "ekibimiz", "surec", "sss", "iletisim", "aero-frc"] as const;
export type ConsentChoice = "accepted" | "denied";
export const actionTargets = [
  ...sectionIds.map(id => `nav:${id}`), ...Array.from({ length: 18 }, (_, i) => `faq:${i}`),
  ...Array.from({ length: 7 }, (_, i) => `discipline:${i}`), ...Array.from({ length: 3 }, (_, i) => `gallery:${i}`),
  "instagram", "tiktok", "email", "participant_login",
] as const;
export type AnalyticsEvent = { type: "page_view" | "apply_click" | "section_view" | "interaction" | "scroll_depth" | "engagement"; target: string };
export function readConsent(value?: string, now = Date.now()): ConsentChoice | null {
  const match = /^(v1|v2)\.(accepted|denied)\.(\d{13})$/.exec(value ?? "");
  if (!match) return null;
  const issued = Number(match[3]);
  if (issued > now || now - issued >= consentMaxAge * 1000) return null;
  return match[2] === "denied" ? "denied" : match[1] === consentVersion ? "accepted" : null;
}
