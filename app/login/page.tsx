'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { Mail, KeyRound, Loader2, ArrowLeft, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [view, setView] = useState<'EMAIL' | 'OTP'>('EMAIL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const supabase = createClient();
  const router = useRouter();

  // Step 1: Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithOtp({
      email: email,
      options: { shouldCreateUser: true },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setView('OTP');
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and Upsert Profile (with Email)
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data, error } = await supabase.auth.verifyOtp({
      email: email,
      token: otp,
      type: 'email',
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (data?.user) {
      // Profile table mein upsert karein (email ke sath)
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: data.user.id,
          full_name: email.split('@')[0], 
          email: email, // IMPORTANT: Email save karna zaroori hai
          role: 'user',
          is_admin: email === 'hello@technosagar.in' ? true : false,
        }, { onConflict: 'id' });

      if (profileError) {
        console.error('Profile save error:', profileError.message);
      }
    }

    router.push('/dashboard');
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full glass-card p-8 space-y-6 border border-white/10">
        
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-extrabold text-white flex items-center justify-center gap-2">
            <span>{view === 'EMAIL' ? 'Welcome Back' : 'Verify Code'}</span>
            <Sparkles className="w-5 h-5 text-indigo-400" />
          </h2>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
            {error}
          </div>
        )}

        {view === 'EMAIL' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                <input 
                  type="email" required value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-10 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 disabled:opacity-50">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Continue with OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">Enter 6-digit Code</label>
              <input 
                type="text" maxLength={6} required value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 text-xs text-white text-center tracking-widest text-lg font-bold focus:outline-none focus:border-emerald-500 transition-all"
              />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 disabled:opacity-50">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify & Login'}
            </button>
            <button type="button" onClick={() => setView('EMAIL')} className="w-full text-xs text-gray-500 hover:text-white flex items-center justify-center gap-1 pt-2">
              <ArrowLeft className="w-3 h-3" /> Change Email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}