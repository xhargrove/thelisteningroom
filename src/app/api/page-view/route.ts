import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import {
  PAGE_VIEW_VISITOR_COOKIE,
  isLikelyBot,
  isValidVisitorId,
  normalizePagePath,
  referrerHost,
} from "@/lib/analytics/page-view";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (isLikelyBot(request.headers.get("user-agent"))) {
    return new NextResponse(null, { status: 204 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const payload = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const path = normalizePagePath(payload.path);
  if (!path) {
    return new NextResponse(null, { status: 204 });
  }

  const requestHost = request.headers.get("host");
  const referrer = referrerHost(payload.referrer, requestHost);

  const cookieHeader = request.headers.get("cookie") ?? "";
  const existingId = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${PAGE_VIEW_VISITOR_COOKIE}=`))
    ?.slice(PAGE_VIEW_VISITOR_COOKIE.length + 1);
  const decodedId = existingId ? decodeURIComponent(existingId) : undefined;
  const visitorId = isValidVisitorId(decodedId) ? decodedId : randomUUID();

  try {
    const supabase = createSupabaseServiceRoleClient();
    const { error } = await supabase.from("page_views").insert({
      path,
      referrer,
      visitor_id: visitorId,
    });
    if (error) {
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(PAGE_VIEW_VISITOR_COOKIE, visitorId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}
