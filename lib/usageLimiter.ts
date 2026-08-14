import { createClient } from '@/lib/supabase/server';

export async function checkAndIncrementUsage(userIp: string = '127.0.0.1') {
  const supabase = await createClient();

  // 1. Get current user session
  const { data: { user } } = await supabase.auth.getUser();

  // 2. If user is logged in, check their profile (Free vs Pro/Admin)
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('plan, role')
      .eq('id', user.id)
      .single();

    // If Pro or Admin, unlimited access
    if (profile && (profile.plan === 'pro' || profile.role === 'admin')) {
      return { allowed: true, remaining: 'Unlimited' };
    }
  }

  // 3. Free User or Guest Limit Logic (e.g., 5 uses per day)
  const DAILY_LIMIT = 5;
  const today = new Date().toISOString().split('T')[0];

  let query = supabase.from('user_usage').select('*').eq('usage_date', today);

  if (user) {
    query = query.eq('user_id', user.id);
  } else {
    query = query.eq('ip_address', userIp);
  }

  const { data: usageRecord } = await query.single();

  if (!usageRecord) {
    // First usage today
    await supabase.from('user_usage').insert({
      user_id: user ? user.id : null,
      ip_address: user ? null : userIp,
      usage_date: today,
      count: 1,
    });
    return { allowed: true, remaining: DAILY_LIMIT - 1 };
  }

  if (usageRecord.count >= DAILY_LIMIT) {
    return { 
      allowed: false, 
      message: 'Daily free limit reached! Upgrade to Pro or login for more.' 
    };
  }

  // Increment usage count
  await supabase
    .from('user_usage')
    .update({ count: usageRecord.count + 1 })
    .eq('id', usageRecord.id);

  return { allowed: true, remaining: DAILY_LIMIT - (usageRecord.count + 1) };
}