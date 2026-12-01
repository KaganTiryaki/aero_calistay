import { requireStaff } from "@/lib/auth/permissions";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { failure, json } from "@/lib/http";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await requireStaff("admin");
    const days = Number(request?.nextUrl.searchParams.get("days") ?? 7);
    if (![1, 7, 30].includes(days)) return json({ error: "BAD_REQUEST" }, 400);
    try {
      const { data, error } = await createAdminSupabase().rpc("site_analytics_report", { p_days: days });
      if (error || !data) return json({ error: "ANALYTICS_UNAVAILABLE" }, 503);
      return json(data);
    } catch { return json({ error: "ANALYTICS_UNAVAILABLE" }, 503); }
  } catch (error) { return failure(error); }
}
