import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_ATTEMPTS = 3;
const BATCH_SIZE = 25; // cap the work per invocation so we never time out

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

  try {
    const supabase = getSupabaseAdmin();

    const { data: failedLogs, error } = await supabase
      .from("webhook_logs")
      .select("id")
      .eq("status", "failed")
      .lt("delivery_attempts", MAX_ATTEMPTS)
      .order("created_at", { ascending: true })
      .limit(BATCH_SIZE);

    if (error) {
      console.error("Failed to fetch webhook logs:", error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!failedLogs?.length) {
      return NextResponse.json({ ok: true, retried: 0 });
    }

    const results = await Promise.allSettled(
      failedLogs.map(async (log) => {
        const res = await fetch(`${baseUrl}/api/webhook/retry`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${process.env.CRON_SECRET}`,
          },
          body: JSON.stringify({ id: log.id }),
        });
        const result = await res.json();
        if (!result.success) {
          throw new Error(result.error || `retry failed for ${log.id}`);
        }
        return log.id;
      })
    );

    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.length - succeeded;

    for (const r of results) {
      if (r.status === "rejected") console.warn("Retry failed:", r.reason);
    }

    return NextResponse.json({
      ok: true,
      attempted: results.length,
      succeeded,
      failed,
    });
  } catch (error) {
    console.error("Webhook retry cron error:", error);
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500 }
    );
  }
}