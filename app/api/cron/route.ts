import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendPlanExpiryWarningEmail } from '@/lib/email';

// Initialize Supabase Admin client with Service Role Key to query across profiles
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: Request) {
  try {
    // 📅 Target date = Exactly 2 days from today
    const targetDateStart = new Date();
    targetDateStart.setDate(targetDateStart.getDate() + 2);
    targetDateStart.setHours(0, 0, 0, 0);

    const targetDateEnd = new Date(targetDateStart);
    targetDateEnd.setHours(23, 59, 59, 999);

    // Fetch profiles expiring in 2 days
    const { data: expiringProfiles, error } = await supabaseAdmin
      .from('profiles')
      .select('id, email, plan_expires_at')
      .gte('plan_expires_at', targetDateStart.toISOString())
      .lte('plan_expires_at', targetDateEnd.toISOString());

    if (error) throw error;

    let emailsSent = 0;
    if (expiringProfiles && expiringProfiles.length > 0) {
      for (const profile of expiringProfiles) {
        if (profile.email && profile.plan_expires_at) {
          const formattedDate = new Date(profile.plan_expires_at).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          });
          
          await sendPlanExpiryWarningEmail(profile.email, formattedDate);
          emailsSent++;
        }
      }
    }

    return NextResponse.json({
      success: true,
      emailsSent,
      message: `Sent ${emailsSent} plan expiration warnings.`
    });
  } catch (err: any) {
    console.error('Cron job error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}