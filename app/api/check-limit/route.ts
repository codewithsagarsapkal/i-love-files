import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId } = body; 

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

    // 2. Fetch Profile (Sirf daily_usage aur plan chahiye)
    let { data: profile, error: fetchError } = await supabaseAdmin
      .from('profiles')
      .select('plan, daily_usage')
      .eq('id', userId)
      .single();

    // Agar profile nahi mili, toh naya profile create karo
    if (fetchError) {
      const { data: newProfile, error: createError } = await supabaseAdmin
        .from('profiles')
        .insert([{ id: userId, plan: 'free', daily_usage: 0 }])
        .select('plan, daily_usage')
        .single();

      if (createError) return NextResponse.json({ allowed: true });
      profile = newProfile;
    }

    // 3. Paid User Check (Pro users ke liye limit nahi hai)
    if (profile?.plan && profile.plan !== 'free') {
      return NextResponse.json({ allowed: true });
    }

    // 4. Universal Limit Check (Free plan = 5 files)
    const FREE_LIMIT = 50;
    const currentUsage = profile?.daily_usage || 0;

    if (currentUsage >= FREE_LIMIT) {
      return NextResponse.json({ 
        allowed: false, 
        limitReached: true, 
        message: "Free limit reached (50/50). Please upgrade to Pro." 
      });
    }

    // 5. Increment Usage
    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({ daily_usage: currentUsage + 1 })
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