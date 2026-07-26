import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { sendReminder } from '@/lib/email';
import dayjs from 'dayjs';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Tier 0 = abhi due nahi hua, kuch mat bhejo
// Tier 1 = due date se 0-2 din
// Tier 2 = 3-6 din
// Tier 3 = 7+ din (aakhri reminder)
function reminderTier(daysOverdue) {
  if (daysOverdue < 0) return 0;
  if (daysOverdue < 3) return 1;
  if (daysOverdue < 7) return 2;
  return 3;
}

const TIER_MESSAGE = {
  1: 'Just a quick reminder 😊',
  2: 'Following up on the invoice. Let me know if you need anything!',
  3: 'This is a final reminder regarding the pending payment.',
};

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

function buildHtml(greetingMessage, paymentLink) {
  return `
    <div style="font-family: sans-serif; padding: 20px; color: #333; max-width: 500px; border: 1px solid #eee; border-radius: 8px;">
      <p>Hi,</p>
      <p>${greetingMessage}</p>
      <p>You can complete the payment here:</p>
      <div style="margin: 25px 0;">
        <a href="${paymentLink}" target="_blank" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
          Pay Invoice Online
        </a>
      </div>
      <p style="font-size: 13px; color: #666;">Or copy this link in your browser: <br/> <a href="${paymentLink}">${paymentLink}</a></p>
      <br/>
      <p>Thanks!</p>
    </div>
  `;
}

export async function GET(request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Admin client zaroori hai — anon client RLS ke baad zero rows dega
    const supabase = getSupabaseAdmin();

    const { data: invoices, error } = await supabase
      .from('invoices')
      .select('id, due_date, payment_link, last_reminder_tier, clients(email)')
      .eq('status', 'pending');

    if (error) throw error;

    if (!invoices?.length) {
      return NextResponse.json({ success: true, emailsSent: 0, skipped: 0 });
    }

    let emailsSent = 0;
    let skipped = 0;

    for (const invoice of invoices) {
      const daysOverdue = dayjs().diff(dayjs(invoice.due_date), 'day');
      const tier = reminderTier(daysOverdue);

      // Abhi due hi nahi hua
      if (tier === 0) {
        skipped++;
        continue;
      }

      // ===== YAHI SPAM FIX HAI =====
      // Is tier ka reminder pehle ja chuka hai -> dobara mat bhejo.
      // Iske bina har cron run par wahi email dobara jaata tha.
      if ((invoice.last_reminder_tier ?? 0) >= tier) {
        skipped++;
        continue;
      }

      const clientEmail = invoice.clients?.email;
      if (!clientEmail || !invoice.payment_link) {
        skipped++;
        continue;
      }

      try {
        await sendReminder({
          to: clientEmail,
          subject: 'Invoice Payment Reminder',
          html: buildHtml(TIER_MESSAGE[tier], invoice.payment_link),
        });
      } catch (sendError) {
        // Email fail hui to tier update mat karo, kal dobara try hoga
        console.error(`Send failed for invoice ${invoice.id}:`, sendError.message);
        continue;
      }

      // Email successfully jaane ke BAAD hi tier record karo
      const { error: updateError } = await supabase
        .from('invoices')
        .update({
          last_reminder_tier: tier,
          last_reminder_at: new Date().toISOString(),
        })
        .eq('id', invoice.id);

      if (updateError) {
        // Yeh log zaroori hai — update fail hua to kal dobara email jayegi
        console.error(`Tier update FAILED for invoice ${invoice.id}:`, updateError.message);
      }

      emailsSent++;
    }

    return NextResponse.json({ success: true, emailsSent, skipped });
  } catch (error) {
    console.error('Reminder Engine Error:', error.message);
    // Purana code status body ke andar bhejta tha, isliye HTTP 200 jaata tha
    // aur cron ko failure ka pata hi nahi chalta tha.
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}