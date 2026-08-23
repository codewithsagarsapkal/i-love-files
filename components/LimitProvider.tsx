"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const LimitContext = createContext<any>(null);

export const LimitProvider = ({ children }: { children: React.ReactNode }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [session, setSession] = useState<any>(null);
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
  }, []);

  const checkAndConsumeLimit = async () => {
    // 1. Agar user logged in hai
    if (session) {
      const response = await fetch("/api/check-limit", {
        method: "POST",
        body: JSON.stringify({ userId: session.user.id }),
      });
      const data = await response.json();
      if (!data.allowed) {
        setIsModalOpen(true);
        return false; // Limit reached
      }
      return true; // Limit allowed
    } 
    
    // 2. Agar user Guest hai
    else {
      let guestUsage = parseInt(localStorage.getItem("guest_usage") || "0");
      if (guestUsage >= 10) {
        setIsModalOpen(true);
        return false;
      }
      localStorage.setItem("guest_usage", (guestUsage + 1).toString());
      return true;
    }
  };

  return (
    <LimitContext.Provider value={{ checkAndConsumeLimit, isModalOpen, setIsModalOpen }}>
      {children}
      {/* Yahan aapka Upgrade Modal call hoga */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-xl font-bold">Limit Reached!</h2>
            <p>Please login or upgrade to continue.</p>
            <button onClick={() => window.location.href = '/login'} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded">
              Login / Upgrade
            </button>
          </div>
        </div>
      )}
    </LimitContext.Provider>
  );
};

export const useLimit = () => useContext(LimitContext);