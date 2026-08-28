import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, count = 1 } = body; 

    // 1. Validate User
    if (!userId) {
      return NextResponse.json({ allowed: false, message: "Please login first" }, { status: 401 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json({ allowed: true }); 
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    // Aaj ki date (YYYY-MM-DD format)
    const today = new Date().toISOString().split('T')[0];

    // 2. Fetch Profile
    let { data: profile, error: fetchError } = await supabaseAdmin
      .from('profiles')
      .select('plan, daily_usage, last_reset_date')
      .eq('id', userId)
      .single();

    // Agar profile nahi mili, toh naya profile create karo
    if (fetchError) {
      const { data: newProfile, error: createError } = await supabaseAdmin
        .from('profiles')
        .insert([{ id: userId, plan: 'free', daily_usage: 0, last_reset_date: today }])
        .select('plan, daily_usage, last_reset_date')
        .single();

      if (createError) return NextResponse.json({ allowed: true });
      profile = newProfile;
    }

    // 3. Paid User Check (Pro users ke liye limit nahi hai)
    if (profile?.plan && profile.plan !== 'free') {
      return NextResponse.json({ allowed: true });
    }

    // 4. Daily Reset Logic
    let currentUsage = profile?.daily_usage || 0;
    const lastReset = profile?.last_reset_date;

    if (lastReset !== today) {
      currentUsage = 0; // Naye din me reset ho jayega
    }

    // 5. Universal Limit Check for Logged-in Users (Limit = 20 files)
    const LOGGED_IN_LIMIT = 20;

    if (currentUsage + count > LOGGED_IN_LIMIT) {
      return NextResponse.json({ 
        allowed: false, 
        limitReached: true, 
        message: `Daily free limit reached (${LOGGED_IN_LIMIT}/${LOGGED_IN_LIMIT} files). Please upgrade to Pro.` 
      });
    }

    // 6. Increment Usage & Update Today's Date
    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({ 
        daily_usage: currentUsage + count,
        last_reset_date: today 
      })
      .eq('id', userId);

    if (updateError) {
      console.error("❌ Failed to update usage:", updateError.message);
    }

    return NextResponse.json({ allowed: true });

  } catch (err: any) {
    console.error("❌ Critical API Error:", err.message);
    return NextResponse.json({ allowed: true });
  }
}