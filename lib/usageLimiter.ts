import { createClient } from '@/lib/supabase/server';

export async function checkAndIncrementUsage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { allowed: false, message: 'Please login first' };
  }

  const today = new Date().toISOString().split('T')[0];
  const LOGGED_IN_LIMIT = 20;

  // Fetch Profile
  let { data: profile } = await supabase
    .from('profiles')
    .select('plan, daily_usage, last_reset_date')
    .eq('id', user.id)
    .single();

  // Pro or Admin -> Unlimited
  if (profile?.plan && profile.plan !== 'free') {
    return { allowed: true, remaining: 'Unlimited' };
  }

  let currentUsage = profile?.daily_usage || 0;
  const lastReset = profile?.last_reset_date;

  // New Day Reset
  if (lastReset !== today) {
    currentUsage = 0;
  }

  if (currentUsage >= LOGGED_IN_LIMIT) {
    return {
      allowed: false,
      message: `Daily free limit reached (${LOGGED_IN_LIMIT}/${LOGGED_IN_LIMIT}). Please upgrade to Pro.`
    };
  }

  // Update Usage in profiles
  await supabase
    .from('profiles')
    .update({
      daily_usage: currentUsage + 1,
      last_reset_date: today
    })
    .eq('id', user.id);

  return { allowed: true, remaining: LOGGED_IN_LIMIT - (currentUsage + 1) };
}