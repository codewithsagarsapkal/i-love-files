'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, X, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
}

export default function UpgradeModal({ isOpen, onClose, message }: UpgradeModalProps) {
  const router = useRouter();
  const supabase = createClient();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser();
      setIsLoggedIn(!!user);
      setIsLoading(false);
    }
    if (isOpen) {
      checkUser();
    }
  }, [isOpen, supabase]);

  if (!isOpen) return null;

  // Exact required message for logged-in users
  const defaultMessage = isLoggedIn 
    ? "Free limit reached. Please upgrade to Pro."
    : "Free guest limit reached. Please log in to continue.";

  const displayMessage = message || defaultMessage;

  const handleAction = () => {
    onClose();
    if (isLoggedIn) {
      router.push('/pricing');
    } else {
      router.push('/login');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md glass-card p-6 sm:p-8 rounded-3xl border border-white/10 bg-[#12121a] shadow-2xl space-y-6 text-center animate-in fade-in zoom-in duration-200">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1.5 rounded-xl hover:bg-white/5 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icon */}
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-500 flex items-center justify-center mx-auto text-white shadow-lg shadow-pink-500/20">
          {isLoggedIn ? <Zap className="w-7 h-7" /> : <Sparkles className="w-7 h-7" />}
        </div>

        {/* Heading & Dynamic Text */}
        <div className="space-y-2">
          <h3 className="text-xl sm:text-2xl font-extrabold text-white">
            {isLoggedIn ? 'Daily Limit Reached' : 'Free Limit Reached'}
          </h3>
          <p className="text-xs sm:text-sm text-gray-300">
            {displayMessage}
          </p>
        </div>

        {/* Dynamic Action Button */}
        <button
          onClick={handleAction}
          disabled={isLoading}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 text-white text-sm font-bold shadow-lg shadow-pink-600/30 hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <span>{isLoggedIn ? 'Upgrade Plan' : 'Log In'}</span>
        </button>

      </div>
    </div>
  );
}