'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  User, Shield, Zap, Sparkles, ArrowLeft, 
  CheckCircle2, LogOut, Crown, Activity, FileText, Loader2, Download, Receipt 
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function UserDashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    async function fetchUserData() {
      try {
        // 1. Get Logged-in User Session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError || !session) {
          router.push('/login');
          return;
        }

        setUser(session.user);

        // 2. Fetch Profile details
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profileData) {
          const today = new Date().toISOString().split('T')[0];
          
          // 🔄 AUTO RESET LOGIC: Agar Naya Din hai toh UI + DB dono me instant 0 reset karo
          if (profileData.last_reset_date !== today) {
            profileData.daily_usage = 0;
            profileData.last_reset_date = today;

            // Background DB update
            await supabase
              .from('profiles')
              .update({ daily_usage: 0, last_reset_date: today })
              .eq('id', session.user.id);
          }

          setProfile(profileData);
        }

        // 3. Fetch Payment History
        const { data: paymentData } = await supabase
          .from('payments')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });

        if (paymentData) {
          setPayments(paymentData);
        }

      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchUserData();
  }, [supabase, router]);

  // 🚀 SIGN OUT HANDLER
  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  // 📄 Professional Print/Save-as-PDF Invoice Handler
  const handleDownloadInvoice = (payment: any) => {
    const invoiceWindow = window.open('', '_blank');
    if (!invoiceWindow) return;

    const formattedDate = payment.created_at
      ? new Date(payment.created_at).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : 'N/A';

    invoiceWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice - ${payment.razorpay_payment_id || 'I Love Files'}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #1e293b; max-width: 800px; margin: 0 auto; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; }
            .brand { font-size: 28px; font-weight: 800; color: #7c3aed; letter-spacing: -0.5px; }
            .invoice-title { font-size: 20px; font-weight: 700; color: #64748b; text-transform: uppercase; }
            .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 30px; }
            .info-block p { margin: 4px 0; font-size: 14px; color: #475569; }
            .info-block strong { color: #0f172a; }
            table { width: 100%; border-collapse: collapse; margin-top: 30px; }
            th, td { border: 1px solid #cbd5e1; padding: 12px 16px; text-align: left; font-size: 14px; }
            th { background-color: #f8fafc; font-weight: 600; color: #334155; }
            .total-box { margin-top: 30px; text-align: right; font-size: 18px; font-weight: 700; color: #0f172a; }
            .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="brand">I Love Files</div>
              <p style="margin:2px 0 0 0; font-size:13px; color:#64748b;">All-In-One Media & PDF Workspace</p>
            </div>
            <div style="text-align: right;">
              <div class="invoice-title">INVOICE</div>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b;"># ${payment.razorpay_payment_id || 'N/A'}</p>
            </div>
          </div>

          <div class="details-grid">
            <div class="info-block">
              <p><strong>Billed To:</strong></p>
              <p>${profile?.full_name || user?.email?.split('@')[0] || 'Valued Customer'}</p>
              <p>${user?.email || ''}</p>
            </div>
            <div class="info-block" style="text-align: right;">
              <p><strong>Date:</strong> ${formattedDate}</p>
              <p><strong>Order ID:</strong> ${payment.razorpay_order_id || 'N/A'}</p>
              <p><strong>Status:</strong> <span style="color: #16a34a; font-weight: 600;">PAID</span></p>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Plan Type</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>I Love Files Pro Subscription Plan</td>
                <td style="text-transform: capitalize;">${(payment.plan_type || 'Pro').replace('_', ' ')}</td>
                <td style="text-align: right;">₹${payment.amount}</td>
              </tr>
            </tbody>
          </table>

          <div class="total-box">
            Total Paid: ₹${payment.amount} INR
          </div>

          <div class="footer">
            Thank you for subscribing to I Love Files!
          </div>

          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    invoiceWindow.document.close();
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
          <p className="text-xs text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // 🔥 PRO CHECK LOGIC
  const isNotFree = profile?.plan && profile?.plan.toLowerCase() !== 'free';
  const isExpired = profile?.plan_expires_at ? new Date(profile.plan_expires_at) < new Date() : false;
  
  const isPro = profile?.is_pro || (isNotFree && !isExpired);

  const currentUsageCount = profile?.daily_usage ?? 0;
  const maxFreeLimit = 20;
  const usagePercentage = isPro ? 0 : Math.min((currentUsageCount / maxFreeLimit) * 100, 100);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>Account Dashboard</span>
              <Sparkles className="w-5 h-5 text-amber-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Manage your subscription plan, usage limits, and account preferences.
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto disabled:opacity-50"
        >
          {loggingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
          <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
        </button>
      </div>

      {/* USER INFO & PLAN CARD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Profile Card */}
        <div className="glass-card p-6 rounded-2xl space-y-4 border border-white/10 md:col-span-1 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto">
              <User className="w-8 h-8" />
            </div>
            
            <div className="text-center space-y-1">
              <h3 className="text-sm font-bold text-white truncate">
                {user?.email ? user.email.split('@')[0] : 'User'}
              </h3>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Account Status</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Active
              </span>
            </div>
            {isPro && profile?.plan_expires_at && (
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-gray-400">Plan Expiry</span>
                <span className="text-amber-300 font-medium">
                  {new Date(profile.plan_expires_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Plan & Usage Summary Card */}
        <div className="glass-card p-6 rounded-2xl space-y-6 border border-amber-500/30 md:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Current Membership</span>
              <div className="flex items-center gap-2">
                {isPro ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-extrabold capitalize">
                    <Crown className="w-4 h-4 text-amber-400" /> Pro Plan ({(profile?.plan || 'Active').replace('_', ' ')})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300 text-xs font-extrabold">
                    <Shield className="w-4 h-4 text-blue-400" /> Free Tier
                  </span>
                )}
              </div>
            </div>

            {!isPro && (
              <Link
                href="/pricing"
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-amber-600/30 flex items-center gap-1.5"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>Upgrade to Pro</span>
              </Link>
            )}
          </div>

          {/* Usage Meter / Unlimited Info */}
          {!isPro ? (
            <div className="space-y-2 bg-black/30 p-4 rounded-xl border border-white/5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-300 font-semibold flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-amber-400" /> Today's Free Limit Usage
                </span>
                <span className="text-amber-400 font-bold">
                  {currentUsageCount} / {maxFreeLimit} Operations Used
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    currentUsageCount >= maxFreeLimit ? 'bg-red-500' : 'bg-gradient-to-r from-amber-500 to-orange-500'
                  }`} 
                  style={{ width: `${usagePercentage}%` }}
                ></div>
              </div>

              <p className="text-[11px] text-gray-400 pt-1">
                {currentUsageCount >= maxFreeLimit 
                  ? '⚠️ You have reached your daily free limit. Upgrade to Pro for unlimited usage.'
                  : `You can perform ${maxFreeLimit - currentUsageCount} more free operations today.`
                }
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-amber-400 shrink-0" />
                <p>Enjoy unlimited file conversions, processing, and downloads without any restriction!</p>
              </div>
              <span className="px-3 py-1 bg-amber-500/20 rounded-lg font-bold text-amber-200 text-nowrap shrink-0">
                Unlimited Access
              </span>
            </div>
          )}
        </div>

      </div>

      {/* BOTTOM SECTION: PAYMENT HISTORY & QUICK SHORTCUTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* PAYMENT HISTORY & INVOICE DOWNLOAD */}
        <div className="glass-card p-6 rounded-2xl space-y-4 border border-white/10 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Receipt className="w-5 h-5 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Payment History & Invoices</h3>
            </div>
            <p className="text-xs text-gray-400">View your past transactions and download printable invoices.</p>
          </div>

          <div className="space-y-3 pt-2 max-h-60 overflow-y-auto">
            {payments.length > 0 ? (
              payments.map((payment, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-black/30 border border-white/5 text-xs gap-2">
                  <div>
                    <p className="font-bold text-white capitalize">{(payment.plan_type || 'Pro').replace('_', ' ')} Plan</p>
                    <p className="text-[10px] text-gray-400">
                      {new Date(payment.created_at).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })} • ₹{payment.amount}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownloadInvoice(payment)}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-amber-500/20 text-amber-400 border border-white/10 flex items-center gap-1.5 transition-all text-[11px] font-semibold shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Invoice</span>
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-gray-500 border border-dashed border-white/10 rounded-xl">
                No payment history found.
              </div>
            )}
          </div>
        </div>

        {/* QUICK TOOL SHORTCUTS */}
        <div className="glass-card p-6 rounded-2xl space-y-4 border border-white/10 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white">Quick Tool Shortcuts</h3>
            <p className="text-xs text-gray-400">Quickly jump to your favorite productivity tools.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link 
              href="/tools/pdf-to-image"
              className="p-3 rounded-xl glass-card hover:bg-white/10 border border-white/5 transition-all flex flex-col gap-2 group"
            >
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">PDF to Image</h4>
                <p className="text-[10px] text-gray-400">Convert pages</p>
              </div>
            </Link>

            <Link 
              href="/pricing"
              className="p-3 rounded-xl glass-card hover:bg-white/10 border border-white/5 transition-all flex flex-col gap-2 group"
            >
              <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-400 group-hover:scale-110 transition-transform">
                <Crown className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Pricing Plans</h4>
                <p className="text-[10px] text-gray-400">View Pro benefits</p>
              </div>
            </Link>

            <Link 
              href="/#tools"
              className="p-3 rounded-xl glass-card hover:bg-white/10 border border-white/5 transition-all flex flex-col gap-2 group"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">All Tools</h4>
                <p className="text-[10px] text-gray-400">Explore suite</p>
              </div>
            </Link>
          </div>
        </div>

      </div>

    </div>
  );
}