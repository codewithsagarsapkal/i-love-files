'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Check, Loader2, Sparkles, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function PricingPage() {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const supabase = createClient();

  const handleUpgrade = async (planType: 'monthly' | 'six_months' | 'yearly') => {
    setLoadingPlan(planType);

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        alert('Please login first to upgrade your plan!');
        window.location.href = '/login';
        return;
      }

      const res = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planType }),
      });
      const data = await res.json();

      if (!data.orderId) {
        alert('Failed to create payment order. Try again.');
        setLoadingPlan(null);
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: "INR",
        name: "I Love Files",
        description: `${planType.toUpperCase()} Pro Subscription`,
        order_id: data.orderId,
        handler: async function (response: any) {
          const verifyRes = await fetch('/api/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              planType,
              userId: user.id,
            }),
          });

          const verifyData = await verifyRes.json();
          if (verifyData.success) {
            alert("Payment Successful! Your plan has been upgraded.");
            window.location.href = '/dashboard';
          } else {
            alert("Payment verification failed: " + verifyData.error);
          }
          setLoadingPlan(null);
        },
        prefill: {
          email: user.email,
        },
        theme: { color: "#7C3AED" }
      };

      const paymentWindow = new (window as any).Razorpay(options);
      paymentWindow.open();

    } catch (err) {
      console.error(err);
      alert('Something went wrong!');
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Back to Home Header */}
      <div className="flex items-center gap-3">
        <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <span className="text-sm font-semibold text-gray-300">Back to Home</span>
      </div>

      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-xs sm:text-sm text-violet-300 border border-violet-500/30">
          <Sparkles className="w-4 h-4 text-violet-400" />
          <span>Flexible Plans for Everyone</span>
        </div>
        <h1 className="text-4xl font-extrabold text-white">Simple, Transparent Pricing</h1>
        <p className="text-gray-400 text-sm max-w-xl mx-auto">Start free or upgrade to Pro for unlimited files, batch processing, and max speed.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* FREE PLAN */}
        <div className="glass-card p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white">Free Plan</h3>
            <div className="text-3xl font-extrabold text-white">₹0 <span className="text-xs font-normal text-gray-400">/ forever</span></div>
            <p className="text-xs text-gray-400">For light personal usage.</p>
            <ul className="space-y-2.5 text-xs text-gray-300 pt-2">
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Limited Free Files</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Standard Speed</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Basic Quality Settings</li>
            </ul>
          </div>
          <Link href="/" className="w-full py-2.5 rounded-xl glass-input text-center text-gray-300 text-xs font-semibold hover:bg-white/10 transition-all block">
            Current Plan
          </Link>
        </div>

        {/* MONTHLY PLAN (₹99) */}
        <div className="glass-card p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white">Monthly Pro</h3>
            <div className="text-3xl font-extrabold text-white">₹99 <span className="text-xs font-normal text-gray-400">/ month</span></div>
            <p className="text-xs text-gray-400">For professional creators.</p>
            <ul className="space-y-2.5 text-xs text-gray-300 pt-2">
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> Unlimited file</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> Batch Processing</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> Max Processing Speed</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-violet-400" /> No Ads & Priority Support</li>
            </ul>
          </div>
          <button 
            onClick={() => handleUpgrade('monthly')}
            disabled={loadingPlan === 'monthly'}
            className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loadingPlan === 'monthly' && <Loader2 className="w-4 h-4 animate-spin" />}
            Get Monthly
          </button>
        </div>

        {/* 6 MONTHS PLAN (₹299) */}
        <div className="glass-card p-6 flex flex-col justify-between space-y-6 border-2 border-violet-500 relative bg-violet-950/20">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-violet-600 to-pink-600 text-[10px] font-bold tracking-wider text-white uppercase shadow-md">
            Most Popular
          </div>
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white">6 Months Pro</h3>
            <div className="text-3xl font-extrabold text-white">₹299 <span className="text-xs font-normal text-gray-400">/ 6 months</span></div>
            <p className="text-xs text-gray-400">Save more with 6 months plan.</p>
            <ul className="space-y-2.5 text-xs text-gray-300 pt-2">
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-pink-400" /> Unlimited file</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-pink-400" /> Batch Processing</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-pink-400" /> Max Processing Speed</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-pink-400" /> No Ads & Priority Support</li>
            </ul>
          </div>
          <button 
            onClick={() => handleUpgrade('six_months')}
            disabled={loadingPlan === 'six_months'}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-semibold hover:opacity-90 transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loadingPlan === 'six_months' && <Loader2 className="w-4 h-4 animate-spin" />}
            Get 6 Months
          </button>
        </div>

        {/* YEARLY PLAN (₹599) */}
        <div className="glass-card p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white">Yearly Pro</h3>
            <div className="text-3xl font-extrabold text-white">₹599 <span className="text-xs font-normal text-gray-400">/ year</span></div>
            <p className="text-xs text-gray-400">Best annual value plan.</p>
            <ul className="space-y-2.5 text-xs text-gray-300 pt-2">
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Unlimited file</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Batch Processing</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Max Processing Speed</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> No Ads & Priority Support</li>
            </ul>
          </div>
          <button 
            onClick={() => handleUpgrade('yearly')}
            disabled={loadingPlan === 'yearly'}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loadingPlan === 'yearly' && <Loader2 className="w-4 h-4 animate-spin" />}
            Get Yearly
          </button>
        </div>

      </div>

    </div>
  );
}