import { requireStaff } from "@/lib/auth/permissions";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { failure, json } from "@/lib/http";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await requireStaff("admin");
    const days = Number(request?.nextUrl.searchParams.get("days") ?? 7);
    const device = request?.nextUrl.searchParams.get("device") ?? "all";
    if (![1, 7, 14, 30].includes(days) || !["all", "mobile", "desktop"].includes(device)) return json({ error: "BAD_REQUEST" }, 400);
    try {
      const { data, error } = await createAdminSupabase().rpc("site_analytics_detailed_report", { p_days: days, p_device: device });
      if (error || !data) return json({ error: "ANALYTICS_UNAVAILABLE" }, 503);
      return json(data);
    } catch { return json({ error: "ANALYTICS_UNAVAILABLE" }, 503); }
  } catch (error) { return failure(error); }
}
