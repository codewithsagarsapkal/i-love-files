import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

export async function POST(req: Request) {
  try {
    const { planType } = await req.json();

    // 💰 Nayi Pricing Structure (Paise mein)
    // Monthly Pro: ₹99 -> 9900 paise
    // 6 Months Pro: ₹299 -> 29900 paise
    // Yearly Pro: ₹599 -> 59900 paise

    let amount = 9900; // Default Monthly price (₹99)

    if (planType === 'six_months') {
      amount = 29900; // 6 Months price in paise (₹299)
    } else if (planType === 'yearly') {
      amount = 59900; // Yearly price in paise (₹599)
    }

    const options = {
      amount: amount,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json({ orderId: order.id, amount: order.amount });
  } catch (error: any) {
    console.error("Razorpay Order Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}