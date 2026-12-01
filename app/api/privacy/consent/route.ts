import { NextRequest } from "next/server";
import { z } from "zod";
import { consentCookie, consentMaxAge, consentVersion, readConsent } from "@/lib/analytics/config";
import { failure, json, protectMutation } from "@/lib/http";

export function GET(request: NextRequest) {
  return json({ choice: readConsent(request.cookies.get(consentCookie)?.value) });
}

export async function POST(request: NextRequest) {
  try {
    protectMutation(request);
    const text = await request.text();
    if (text.length > 128) return json({ error: "BAD_REQUEST" }, 400);
    const parsed = z.object({ choice: z.enum(["accepted", "denied"]), version: z.string().max(8).optional() }).strict().safeParse(JSON.parse(text));
    if (!parsed.success) return json({ error: "BAD_REQUEST" }, 400);
    if (parsed.data.choice === "accepted" && parsed.data.version !== consentVersion) return json({ error: "CONSENT_VERSION_CHANGED" }, 409);
    const response = json({ choice: parsed.data.choice });
    response.cookies.set(consentCookie, `${consentVersion}.${parsed.data.choice}.${Date.now()}`, {
      httpOnly: true, secure: request.nextUrl.protocol === "https:", sameSite: "lax", path: "/", maxAge: consentMaxAge,
    });
    return response;
  } catch (error) {
    return error instanceof SyntaxError ? json({ error: "BAD_REQUEST" }, 400) : failure(error);
  }
}
