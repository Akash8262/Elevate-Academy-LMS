import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ShieldCheck, UserCheck } from 'lucide-react';
import { useLms } from '../context/LmsContext';

export const LoginPage: React.FC = () => {
  const { db, loginWithDemoAccount, loginWithEmail, resetAllDemoData } = useLms();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const routeForRole = (role: string) => {
    if (role === 'super_admin') return '/admin';
    if (role === 'instructor') return '/instructor';
    return '/dashboard';
  };

  const handleDemoLogin = (userId: string, role: string) => {
    const res = loginWithDemoAccount(userId);
    if (res.ok) {
      navigate(routeForRole(role));
    } else {
      setError(res.error || 'Unable to sign in.');
    }
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithEmail(email);
    if (res.ok) {
      const matched = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      navigate(routeForRole(matched?.role || 'student'));
    } else {
      setError(res.error || 'Sign-in failed.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#252821]">Sign In to {db.settings.academyName}</h1>
          <p className="text-sm text-[#77796F] mt-1">
            Local Standard authentication mode is active. Use one-click demo accounts below or sign in with a seeded account email.
          </p>
        </div>
        <button
          type="button"
          onClick={resetAllDemoData}
          className="px-3 py-1.5 rounded-[6px] border border-[#E5E3DC] text-xs font-semibold text-[#77796F] hover:text-[#252821] shrink-0"
        >
          Reset Demo Seed Data
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-[6px] bg-[#F6EFE8] border border-[#B84A43]/30 text-xs text-[#B84A43]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* One-Click Demo Role Accounts */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#315C4B]">
            <ShieldCheck className="w-4 h-4" />
            <span>Demo Role Accounts (Standard)</span>
          </div>

          <div className="space-y-3">
            {db.users.map((u) => {
              const lvl = db.levels.find((l) => l.id === u.levelId);
              return (
                <div
                  key={u.id}
                  className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#252821]">{u.fullName}</span>
                      <span className="px-2 py-0.5 rounded-[4px] bg-[#FFFFFF] border border-[#E5E3DC] text-[11px] font-semibold text-[#315C4B] uppercase">
                        {u.role.replace('_', ' ')}
                      </span>
                      {lvl && (
                        <span className="px-2 py-0.5 rounded-[4px] bg-[#F6EFE8] text-[11px] font-medium text-[#B87945]">
                          {lvl.name} ({lvl.code})
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#77796F] mt-0.5">{u.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin(u.id, u.role)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] text-xs font-semibold text-white shrink-0"
                    style={{ backgroundColor: db.settings.primaryColor }}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Enter as {u.role === 'super_admin' ? 'Admin' : u.role === 'instructor' ? 'Instructor' : 'Student'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Email Sign-In */}
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4 h-fit">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B87945]">
            <KeyRound className="w-4 h-4" />
            <span>Account Email Sign In</span>
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav.sharma@elevateacademy.example"
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2.5 rounded-[6px] text-xs font-semibold text-white"
              style={{ backgroundColor: db.settings.primaryColor }}
            >
              Sign In with Email
            </button>
          </form>

          <div className="pt-3 border-t border-[#E5E3DC] text-xs text-[#77796F]">
            New learner?{' '}
            <Link to="/register" className="font-semibold text-[#315C4B] hover:underline">
              Create a student account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
