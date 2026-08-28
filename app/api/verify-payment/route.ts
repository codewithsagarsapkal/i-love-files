import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { sendPlanPurchaseEmail, sendAdminPaymentNotification } from '@/lib/email';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

export async function POST(req: Request) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planType, userId } = await req.json();

    // 1. Signature Verification
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ success: false, error: "Invalid signature" }, { status: 400 });
    }

    // 2. Expiry Date & Amount Calculation
    const expiresAt = new Date();
    if (planType === 'monthly') {
      expiresAt.setMonth(expiresAt.getMonth() + 1);
    } else if (planType === 'six_months') {
      expiresAt.setMonth(expiresAt.getMonth() + 6);
    } else if (planType === 'yearly') {
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);
    }

    const planPrices: Record<string, number> = {
      monthly: 99,
      six_months: 299,
      yearly: 599,
    };
    const amount = planPrices[planType] || 0;

    // 3. 'payments' Table mein Entry Insert karein
    const { error: paymentError } = await supabaseAdmin
      .from('payments')
      .insert({
        user_id: userId,
        razorpay_order_id: razorpay_order_id,
        razorpay_payment_id: razorpay_payment_id,
        plan_type: planType,
        amount: amount,
        currency: 'INR',
        status: 'success',
        created_at: new Date().toISOString(),
      });

    if (paymentError) {
      console.error('Payment Table Insert Error:', paymentError);
      throw paymentError;
    }

    // 4. 'profiles' Table mein Plan & Expiry Update karein aur Email fetch karein
    const { data: updatedProfile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .update({
        plan: planType,
        plan_expires_at: expiresAt.toISOString(),
      })
      .eq('id', userId)
      .select('email')
      .single();

    if (profileError) {
      console.error('Profile Update Error:', profileError);
      throw profileError;
    }

    // 5. Automated Email Triggers
    if (updatedProfile?.email) {
      const formattedExpiryDate = expiresAt.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      // User Confirmation Email
      await sendPlanPurchaseEmail(
        updatedProfile.email,
        planType,
        amount,
        formattedExpiryDate
      );

      // Admin Alert Email -> Sent to support@ilovefiles.in
      await sendAdminPaymentNotification({
        userEmail: updatedProfile.email,
        planName: planType,
        amount: amount,
        paymentId: razorpay_payment_id,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}