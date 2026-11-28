import { requireStaff } from "@/lib/auth/permissions";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { failure, json } from "@/lib/http";

export async function GET() {
  try {
    await requireStaff("admin");
    try {
      const { data, error } = await createAdminSupabase().rpc("site_analytics_summary");
      if (error || !data) return json({ error: "ANALYTICS_UNAVAILABLE" }, 503);
      return json(data);
    } catch { return json({ error: "ANALYTICS_UNAVAILABLE" }, 503); }
  } catch (error) { return failure(error); }
}
