import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60; // raise if the reminder run is slow

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null);

  if (!baseUrl) {
    return NextResponse.json(
      { error: "NEXT_PUBLIC_APP_URL not configured" },
      { status: 500 }
    );
  }

  try {
    // Interim: call the existing endpoint, but signed.
    // Better refactor: move the reminder logic into lib/reminders.js and
    // call it directly here — one less network hop, one less public surface.
    const res = await fetch(`${baseUrl}/api/send-reminder`, {
      headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
      cache: "no-store",
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Reminder run failed:", res.status, data);
      return NextResponse.json(
        { ok: false, status: res.status, data },
        { status: 502 }
      );
    }

    console.log("Reminder run complete:", data);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    console.error("Reminder cron error:", error);
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500 }
    );
  }
}