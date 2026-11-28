import { NextRequest } from "next/server";
import { z } from "zod";
import { consentCookie, consentMaxAge, readConsent } from "@/lib/analytics/config";
import { failure, json, protectMutation } from "@/lib/http";

export function GET(request: NextRequest) {
  return json({ choice: readConsent(request.cookies.get(consentCookie)?.value) });
}

export async function POST(request: NextRequest) {
  try {
    protectMutation(request);
    const text = await request.text();
    if (text.length > 128) return json({ error: "BAD_REQUEST" }, 400);
    const parsed = z.object({ choice: z.enum(["accepted", "denied"]) }).strict().safeParse(JSON.parse(text));
    if (!parsed.success) return json({ error: "BAD_REQUEST" }, 400);
    const response = json({ choice: parsed.data.choice });
    response.cookies.set(consentCookie, `v1.${parsed.data.choice}.${Date.now()}`, {
      httpOnly: true, secure: request.nextUrl.protocol === "https:", sameSite: "lax", path: "/", maxAge: consentMaxAge,
    });
    return response;
  } catch (error) {
    return error instanceof SyntaxError ? json({ error: "BAD_REQUEST" }, 400) : failure(error);
  }
}
