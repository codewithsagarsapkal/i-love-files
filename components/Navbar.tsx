'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { User as UserIcon, LogIn, Sparkles } from 'lucide-react';
import { User } from '@supabase/supabase-js';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };

    fetchUser();

    // Listen to auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  return (
    <header className="w-full border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-pink-600 flex items-center justify-center text-white font-bold shadow-lg shadow-violet-600/30 group-hover:scale-105 transition-transform">
            ILF
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-bold tracking-tight text-white">ilovefiles</span>
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            </div>
            <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase">Tools Suite</p>
          </div>
        </Link>

        {/* Right Side Navigation Actions */}
        <div className="flex items-center gap-4">
          {user ? (
            // Clickable User Email -> Redirects to Dashboard
            <Link 
              href="/dashboard" 
              className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card border border-white/10 hover:border-violet-500/50 transition-all text-sm text-gray-200 group"
            >
              <UserIcon className="w-4 h-4 text-violet-400 group-hover:scale-110 transition-transform" />
              <span className="max-w-[180px] truncate">{user.email}</span>
            </Link>
          ) : (
            // Only Login Button (No Sign Up / Sign In split)
            <Link 
              href="/login" 
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all shadow-lg shadow-violet-600/30"
            >
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </Link>
          )}
        </div>

      </div>
    </header>
  );
}