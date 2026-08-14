'use client';
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { createClient } from '../../lib/supabase/client';

interface LimitContextType {
  checkLimit: (user: any, plan: string) => Promise<boolean>;
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  modalType: string;
}

const LimitContext = createContext<LimitContextType | null>(null);

export const LimitProvider = ({ children }: { children: ReactNode }) => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalType, setModalType] = useState<string>('login');
  const supabase = createClient();

  const checkLimit = async (user: any, plan: string) => {
    // 1. Guest Check (Limit: 10 files)
    if (!user) {
      const guestUsage = parseInt(localStorage.getItem('guest_usage') || '0', 10);
      if (guestUsage >= 10) {
        setModalType('login');
        setShowModal(true);
        return false;
      }
      localStorage.setItem('guest_usage', (guestUsage + 1).toString());
      return true;
    }

    // 2. Pro User Check (Unlimited) - Fixed to support any non-free active plan
    if (plan && plan !== 'free') return true;

    // 3. Logged-in Free User Check via API (Limit: 5 files)
    try {
      const res = await fetch('/api/check-limit', { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }) 
      });
      const data = await res.json();

      if (!data.allowed) {
        setModalType('upgrade');
        setShowModal(true);
        return false;
      }
      return true;
    } catch (err) {
      console.error('Limit check error:', err);
      return true;
    }
  };

  return (
    <LimitContext.Provider value={{ checkLimit, showModal, setShowModal, modalType }}>
      {children}
    </LimitContext.Provider>
  );
};

export const useLimit = () => {
  const context = useContext(LimitContext);
  if (!context) {
    throw new Error('useLimit must be used within a LimitProvider');
  }
  return context;
};