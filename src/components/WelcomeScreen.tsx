/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, ArrowRight, UserPlus, CheckCircle } from 'lucide-react';
import { UserRole } from '../types';

export const WelcomeScreen: React.FC = () => {
  const { loginWithGoogle, loginAsDemo, registerMember } = useAuth();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+256 ');
  const [email, setEmail] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('member');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !email) {
      alert('Please fill in all required fields.');
      return;
    }
    setLoading(true);
    try {
      await registerMember({ fullName, phone, email, nationalId, role: selectedRole });
      setSuccessMsg('Registration successful!');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-[#101F3D] flex flex-col items-center justify-center py-8 px-4">
      {/* Header / Logo and Name */}
      <div className="flex flex-col items-center mb-6">
        <div className="w-14 h-14 rounded-2xl bg-[#101F3D] flex items-center justify-center shadow-lg mb-3">
          <Shield className="w-8 h-8 text-[#DDB642]" />
        </div>
        <h1 className="text-2xl font-black tracking-tight text-[#101F3D]">BROTHERHOOD UG</h1>
        <p className="text-xs text-[#91A0B5] font-medium uppercase tracking-wider mt-0.5">Together We Grow</p>
      </div>

      {/* Login & Registration Box */}
      <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-xl">
        <div className="flex border-b border-slate-100 mb-6">
          <button
            onClick={() => setActiveTab('login')}
            className={`flex-1 pb-3 text-sm font-bold border-b-2 transition ${
              activeTab === 'login' ? 'border-[#101F3D] text-[#101F3D]' : 'border-transparent text-[#91A0B5] hover:text-[#101F3D]'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={`flex-1 pb-3 text-sm font-bold border-b-2 transition ${
              activeTab === 'register' ? 'border-[#101F3D] text-[#101F3D]' : 'border-transparent text-[#91A0B5] hover:text-[#101F3D]'
            }`}
          >
            Register
          </button>
        </div>

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {activeTab === 'login' ? (
          <div className="space-y-4">
            <button
              onClick={() => loginWithGoogle()}
              className="w-full py-3 px-4 rounded-2xl bg-[#101F3D] text-white font-bold text-sm shadow hover:bg-slate-800 transition flex items-center justify-center space-x-3"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-3 text-[#91A0B5] text-[11px] uppercase tracking-wider">Instant Access</span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => loginAsDemo('member')}
                className="w-full py-2.5 px-4 rounded-xl bg-[#F4F6FA] border border-slate-200 hover:bg-[#F9F1D9] text-left transition flex items-center justify-between group"
              >
                <div>
                  <div className="text-xs font-bold text-[#101F3D]">Member Account</div>
                  <div className="text-[11px] text-[#91A0B5]">Ronald Mugisha</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#DDB642] group-hover:translate-x-1 transition" />
              </button>

              <button
                onClick={() => loginAsDemo('admin')}
                className="w-full py-2.5 px-4 rounded-xl bg-[#F4F6FA] border border-slate-200 hover:bg-[#F9F1D9] text-left transition flex items-center justify-between group"
              >
                <div>
                  <div className="text-xs font-bold text-[#101F3D]">Admin Account</div>
                  <div className="text-[11px] text-[#91A0B5]">Grace Nakato</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#DDB642] group-hover:translate-x-1 transition" />
              </button>

              <button
                onClick={() => loginAsDemo('treasurer')}
                className="w-full py-2.5 px-4 rounded-xl bg-[#F4F6FA] border border-slate-200 hover:bg-[#F9F1D9] text-left transition flex items-center justify-between group"
              >
                <div>
                  <div className="text-xs font-bold text-[#101F3D]">Treasurer Account</div>
                  <div className="text-[11px] text-[#91A0B5]">David Okello</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#DDB642] group-hover:translate-x-1 transition" />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-[#101F3D] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Kato John"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6FA] border border-slate-200 text-[#101F3D] text-xs focus:outline-none focus:border-[#101F3D]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#101F3D] mb-1">Telephone (Airtel)</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+256 700 000000"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6FA] border border-slate-200 text-[#101F3D] text-xs focus:outline-none focus:border-[#101F3D]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#101F3D] mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6FA] border border-slate-200 text-[#101F3D] text-xs focus:outline-none focus:border-[#101F3D]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#101F3D] mb-1">National ID (NIN)</label>
              <input
                type="text"
                required
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                placeholder="CM12345678ABCD"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6FA] border border-slate-200 text-[#101F3D] text-xs focus:outline-none focus:border-[#101F3D]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#101F3D] mb-1">Role</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6FA] border border-slate-200 text-[#101F3D] text-xs focus:outline-none focus:border-[#101F3D]"
              >
                <option value="member">Member</option>
                <option value="treasurer">Treasurer</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#101F3D] text-white font-bold text-xs shadow hover:bg-slate-800 transition flex items-center justify-center space-x-2"
            >
              <UserPlus className="w-4 h-4 text-[#DDB642]" />
              <span>{loading ? 'Processing...' : 'Register Account'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
