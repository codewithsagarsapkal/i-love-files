import { NextResponse } from 'next/server';
import { sendWelcomeEmail } from '@/lib/email';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const { email, userId } = await req.json();

    if (!email || !userId) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    // Check if welcome email was already sent in profiles table
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('welcome_sent')
      .eq('id', userId)
      .single();

    if (!profile?.welcome_sent) {
      // Send Email
      await sendWelcomeEmail(email);

      // Mark as sent in DB
      await supabaseAdmin
        .from('profiles')
        .update({ welcome_sent: true })
        .eq('id', userId);

      return NextResponse.json({ success: true, message: 'Welcome email sent' });
    }

    return NextResponse.json({ success: true, message: 'Welcome email already sent previously' });
  } catch (error) {
    console.error('Error in welcome API route:', error);
    return NextResponse.json({ error: 'Failed to send welcome email' }, { status: 500 });
  }
}