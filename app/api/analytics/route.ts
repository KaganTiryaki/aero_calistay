import { NextRequest } from "next/server";
import { z } from "zod";
import { actionTargets, consentCookie, readConsent, sectionIds } from "@/lib/analytics/config";
import { failure, json, protectMutation } from "@/lib/http";
import { createAdminSupabase } from "@/lib/supabase/admin";

const event = z.discriminatedUnion("type", [
  z.object({ type: z.literal("page_view"), target: z.literal("") }).strict(),
  z.object({ type: z.literal("apply_click"), target: z.literal("") }).strict(),
  z.object({ type: z.literal("section_view"), target: z.enum(sectionIds) }).strict(),
  z.object({ type: z.literal("interaction"), target: z.enum(actionTargets) }).strict(),
  z.object({ type: z.literal("scroll_depth"), target: z.enum(["25", "50", "75", "100"]) }).strict(),
  z.object({ type: z.literal("engagement"), target: z.enum(["15", "30", "60", "120"]) }).strict(),
]);
const schema = z.object({ viewId: z.uuid(), device: z.enum(["mobile", "desktop"]), events: z.array(event).min(1).max(10) }).strict();

export async function POST(request: NextRequest) {
  try {
    protectMutation(request);
    if (readConsent(request.cookies.get(consentCookie)?.value) !== "accepted") return json({ error: "CONSENT_REQUIRED" }, 403);
    const referrer = request.headers.get("referer");
    if (!referrer) return json({ error: "FORBIDDEN" }, 403);
    const source = new URL(referrer);
    if (source.origin !== request.headers.get("origin") || source.pathname !== "/") return json({ error: "FORBIDDEN" }, 403);
    if (Number(request.headers.get("content-length")) > 2048) return json({ error: "BAD_REQUEST" }, 400);
    const text = await request.text();
    if (text.length > 2048) return json({ error: "BAD_REQUEST" }, 400);
    const parsed = schema.safeParse(JSON.parse(text));
    if (!parsed.success) return json({ error: "BAD_REQUEST" }, 400);
    try {
      const { viewId, device, events } = parsed.data;
      const { error } = await createAdminSupabase().rpc("record_site_analytics_v2", { p_view_id: viewId, p_device: device, p_events: events });
      if (error) return json({ error: "ANALYTICS_UNAVAILABLE" }, 503);
      return json({ ok: true });
    } catch { return json({ error: "ANALYTICS_UNAVAILABLE" }, 503); }
  } catch (error) {
    return error instanceof SyntaxError ? json({ error: "BAD_REQUEST" }, 400) : failure(error);
  }
}
