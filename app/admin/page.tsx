'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ShieldAlert, Users, Crown, Activity, ArrowLeft, 
  Search, Loader2, Sparkles, TrendingUp, DollarSign, CheckCircle2, XCircle
} from 'lucide-react';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [stats, setStats] = useState({
    totalUsers: 0,
    proUsers: 0,
    freeUsers: 0,
    dailyUsers: 0,
    monthlyUsers: 0,
    yearlyUsers: 0,
    dailySales: 0,
    monthlySales: 0,
    yearlySales: 0,
  });

  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    async function verifyAdminAndFetchData() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          router.push('/login');
          return;
        }

        // Check if current user is admin
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (!profile || !profile.is_admin) {
          router.push('/dashboard');
          return;
        }

        setIsAdmin(true);

        // Fetch all profiles/users
        const { data: allProfiles, error } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;

        // Fetch all payments for sales metrics
        const { data: allPayments } = await supabase
          .from('payments')
          .select('*');

        if (allPayments) {
          setPayments(allPayments);
        }

        if (allProfiles) {
          setUsers(allProfiles);

          // Calculate counts (Pro if plan is not 'free' / null)
          const proCount = allProfiles.filter(p => p.plan && p.plan !== 'free').length;
          const freeCount = allProfiles.length - proCount;

          // Time calculations for Analytics
          const now = new Date();
          const todayStr = now.toISOString().split('T')[0];
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();

          const dailyRegs = allProfiles.filter(p => p.created_at && p.created_at.startsWith(todayStr)).length;
          const monthlyRegs = allProfiles.filter(p => {
            const d = new Date(p.created_at);
            return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
          }).length;
          const yearlyRegs = allProfiles.filter(p => {
            const d = new Date(p.created_at);
            return d.getFullYear() === currentYear;
          }).length;

          // Sales calculations
          let dSales = 0;
          let mSales = 0;
          let ySales = 0;

          (allPayments || []).forEach(pay => {
            const payDate = new Date(pay.created_at);
            const amount = Number(pay.amount) || 0;

            if (pay.created_at.startsWith(todayStr)) dSales += amount;
            if (payDate.getMonth() === currentMonth && payDate.getFullYear() === currentYear) mSales += amount;
            if (payDate.getFullYear() === currentYear) ySales += amount;
          });

          setStats({
            totalUsers: allProfiles.length,
            proUsers: proCount,
            freeUsers: freeCount,
            dailyUsers: dailyRegs,
            monthlyUsers: monthlyRegs,
            yearlyUsers: yearlyRegs,
            dailySales: dSales,
            monthlySales: mSales,
            yearlySales: ySales,
          });
        }

      } catch (err) {
        console.error('Error loading admin panel:', err);
      } finally {
        setLoading(false);
      }
    }

    verifyAdminAndFetchData();
  }, [supabase, router]);

  // Update user subscription plan using correct database column ('plan_expires_at')
  const handleUpdatePlan = async (userId: string, planName: string, durationMonths: number) => {
    try {
      const expiryDate = new Date();
      if (durationMonths > 0) {
        expiryDate.setMonth(expiryDate.getMonth() + durationMonths);
      } else {
        expiryDate.setFullYear(expiryDate.getFullYear() - 1);
      }

      const updateData = {
        plan: durationMonths > 0 ? planName : 'free',
        plan_expires_at: durationMonths > 0 ? expiryDate.toISOString() : null,
      };

      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', userId);

      if (error) throw error;

      // Refresh local state & recount stats
      const updatedUsers = users.map(u => u.id === userId ? { ...u, ...updateData } : u);
      setUsers(updatedUsers);

      const proCount = updatedUsers.filter(p => p.plan && p.plan !== 'free').length;
      setStats(prev => ({
        ...prev,
        proUsers: proCount,
        freeUsers: updatedUsers.length - proCount,
      }));

      alert(`Successfully updated user plan to "${planName}"!`);
    } catch (err: any) {
      console.error('Error updating plan:', err);
      alert(`Failed to update plan status: ${err.message || 'Unknown error'}`);
    }
  };

  // Toggle activation status
  const handleToggleActivation = async (userId: string, currentStatus: boolean) => {
    try {
      const newStatus = currentStatus === false ? true : false;
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: newStatus })
        .eq('id', userId);

      setUsers(users.map(u => u.id === userId ? { ...u, is_active: newStatus } : u));
    } catch (err) {
      console.error('Error toggling activation:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-xs text-gray-400">Verifying Admin Access...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  const filteredUsers = users.filter(u => 
    (u.email && u.email.toLowerCase().includes(searchTerm.toLowerCase())) || 
    (u.full_name && u.full_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    u.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>Admin Control Panel</span>
              <ShieldAlert className="w-6 h-6 text-red-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Manage platform users, upgrade pro memberships, and monitor complete analytics & sales.
            </p>
          </div>
        </div>
      </div>

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        <div className="glass-card p-6 rounded-2xl border border-white/10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Total Users</p>
            <h3 className="text-2xl font-black text-white mt-1">{stats.totalUsers}</h3>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-amber-500/30 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Pro Members</p>
            <h3 className="text-2xl font-black text-amber-400 mt-1">{stats.proUsers}</h3>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-white/10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Free Tier Users</p>
            <h3 className="text-2xl font-black text-white mt-1">{stats.freeUsers}</h3>
          </div>
        </div>

      </div>

      {/* ANALYTICS & SALES METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="glass-card p-6 rounded-2xl space-y-4 border border-white/10">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            <span>User Acquisition & Signups</span>
          </h3>
          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-black/30 border border-white/5 text-center">
              <p className="text-[10px] uppercase text-gray-400 font-semibold">Daily New</p>
              <p className="text-xl font-black text-white mt-1">{stats.dailyUsers}</p>
            </div>
            <div className="p-4 rounded-xl bg-black/30 border border-white/5 text-center">
              <p className="text-[10px] uppercase text-gray-400 font-semibold">Monthly New</p>
              <p className="text-xl font-black text-indigo-400 mt-1">{stats.monthlyUsers}</p>
            </div>
            <div className="p-4 rounded-xl bg-black/30 border border-white/5 text-center">
              <p className="text-[10px] uppercase text-gray-400 font-semibold">Yearly New</p>
              <p className="text-xl font-black text-amber-400 mt-1">{stats.yearlyUsers}</p>
            </div>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl space-y-4 border border-white/10">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Sales & Revenue Analytics</span>
          </h3>
          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-black/30 border border-white/5 text-center">
              <p className="text-[10px] uppercase text-gray-400 font-semibold">Daily Sales</p>
              <p className="text-xl font-black text-emerald-400 mt-1">₹{stats.dailySales}</p>
            </div>
            <div className="p-4 rounded-xl bg-black/30 border border-white/5 text-center">
              <p className="text-[10px] uppercase text-gray-400 font-semibold">Monthly Sales</p>
              <p className="text-xl font-black text-emerald-400 mt-1">₹{stats.monthlySales}</p>
            </div>
            <div className="p-4 rounded-xl bg-black/30 border border-white/5 text-center">
              <p className="text-[10px] uppercase text-gray-400 font-semibold">Yearly Sales</p>
              <p className="text-xl font-black text-emerald-400 mt-1">₹{stats.yearlySales}</p>
            </div>
          </div>
        </div>

      </div>

      {/* USERS DIRECTORY */}
      <div className="glass-card p-6 rounded-2xl space-y-6 border border-white/10">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Registered Users Directory</span>
          </h3>

          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input 
              type="text"
              placeholder="Search by email, name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 font-semibold">
                <th className="py-3 px-4">User Email / Name</th>
                <th className="py-3 px-4">Current Plan</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((u) => {
                  const isActive = u.is_active !== false;
                  const isProUser = u.plan && u.plan !== 'free';

                  return (
                    <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-white">{u.email || u.full_name || 'N/A'}</p>
                        <p className="text-[10px] font-mono text-gray-400 truncate max-w-[220px]">{u.id}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        {isProUser ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-[10px]">
                            <Crown className="w-3 h-3 text-amber-400" /> {u.plan}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300 font-semibold text-[10px]">
                            Free Tier
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {isActive ? (
                          <span className="text-emerald-400 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Active
                          </span>
                        ) : (
                          <span className="text-red-400 font-semibold flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> Deactivated
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2 flex-wrap">
                          <button
                            onClick={() => handleToggleActivation(u.id, isActive)}
                            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                              isActive 
                                ? 'bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20' 
                                : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                            }`}
                          >
                            {isActive ? 'Deactivate' : 'Activate'}
                          </button>

                          <button
                            onClick={() => handleUpdatePlan(u.id, 'Pro (1 Month)', 1)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 hover:bg-amber-500/20 font-bold text-[10px] transition-all"
                          >
                            + Pro (1M)
                          </button>

                          <button
                            onClick={() => handleUpdatePlan(u.id, 'Pro (6 Months)', 6)}
                            className="px-2.5 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 hover:bg-orange-500/20 font-bold text-[10px] transition-all"
                          >
                            + Pro (6M)
                          </button>

                          <button
                            onClick={() => handleUpdatePlan(u.id, 'Pro (1 Year)', 12)}
                            className="px-2.5 py-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 hover:bg-yellow-500/20 font-bold text-[10px] transition-all"
                          >
                            + Pro (1Y)
                          </button>

                          {isProUser && (
                            <button
                              onClick={() => handleUpdatePlan(u.id, 'free', 0)}
                              className="px-2.5 py-1.5 rounded-lg bg-gray-500/10 border border-gray-500/20 text-gray-300 hover:bg-gray-500/20 font-bold text-[10px] transition-all"
                            >
                              Revoke
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-400">
                    No users found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}