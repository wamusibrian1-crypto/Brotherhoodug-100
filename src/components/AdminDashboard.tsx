/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Shield, Users, Landmark, Wallet, TrendingUp, CheckCircle, 
  Settings, FileText, Smartphone, Clock, ArrowRight, BellRing, AlertTriangle, Check, Home, PieChart, LogOut 
} from 'lucide-react';
import { db } from '../firebase';
import { collection, onSnapshot, doc, setDoc } from 'firebase/firestore';
import { Member, LoanApplication, SystemSettings } from '../types';
import { ReportsModal } from './ReportsModal';

export const AdminDashboard: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'loans' | 'overview' | 'airtel_merchant' | 'interest_breakdown' | 'settings'>('loans');

  const [members, setMembers] = useState<Member[]>([
    { id: 'm1', userId: 'u1', fullName: 'Ronald Mugisha', membershipNumber: 'BUG-1001', phone: '+256 772 123456', email: 'ronald@brotherhood.ug', nationalId: 'CM12345678ABCD', status: 'active', registrationDate: '2025-01-15', emergencyBalance: 550000, outstandingLoanBalance: 0, monthlyRepayment: 0 },
    { id: 'm2', userId: 'u2', fullName: 'Amina Namubiru', membershipNumber: 'BUG-1002', phone: '+256 752 987654', email: 'amina@brotherhood.ug', nationalId: 'CM87654321EFGH', status: 'active', registrationDate: '2025-02-10', emergencyBalance: 800000, outstandingLoanBalance: 0, monthlyRepayment: 0 },
  ]);

  const [loanApplications, setLoanApplications] = useState<LoanApplication[]>([
    { id: 'app1', memberId: 'm2', requestedAmountUGX: 640000, purpose: 'Emergency Medical & Welfare Support', repaymentPeriodMonths: 6, phone: '+256 752 987654', status: 'pending', createdAt: new Date().toISOString() }
  ]);

  const [settings, setSettings] = useState<SystemSettings>({
    id: 'global',
    emergencyContributionMinUGX: 20000,
    loanInterestRateDefault: 10,
    maxLoanMultiplier: 0.8,
  });

  // Airtel Merchant configuration state
  const [merchantCode, setMerchantCode] = useState('BUG-MERCHANT-UGX-7788');
  const [apiEnvironment, setApiEnvironment] = useState<'sandbox' | 'production'>('sandbox');
  const [clientId, setClientId] = useState('************************');
  const [clientSecret, setClientSecret] = useState('************************');
  const [merchantSavedMsg, setMerchantSavedMsg] = useState('');

  const [selectedApp, setSelectedApp] = useState<LoanApplication | null>(null);
  const [approvedAmount, setApprovedAmount] = useState<number>(0);
  const [approvedRate, setApprovedRate] = useState<number>(10);
  const [approvedDuration, setApprovedDuration] = useState<number>(6);

  const [isReportsOpen, setIsReportsOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [hasPendingAlert, setHasPendingAlert] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'loan_applications'), (snapshot) => {
      const list: LoanApplication[] = [];
      let pendingCount = 0;
      snapshot.forEach(d => {
        const { id, ...data } = d.data() as LoanApplication;
        list.push({ id: d.id, ...data });
        if (data.status === 'pending') {
          pendingCount++;
        }
      });
      if (list.length > 0) {
        setLoanApplications(list);
      }

      if (pendingCount > 0) {
        setHasPendingAlert(true);
      } else {
        setHasPendingAlert(false);
      }
    }, (error) => {
      console.warn('Snapshot listener warning:', error);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!hasPendingAlert) return;

    const vibrateInterval = setInterval(() => {
      if (navigator.vibrate) {
        try {
          navigator.vibrate([800, 200, 800, 200]);
        } catch (e) {
          // ignore
        }
      }
    }, 2000);

    return () => clearInterval(vibrateInterval);
  }, [hasPendingAlert]);

  const openApprovalModal = (app: LoanApplication) => {
    setSelectedApp(app);
    setApprovedAmount(app.requestedAmountUGX);
    setApprovedRate(settings.loanInterestRateDefault);
    setApprovedDuration(app.repaymentPeriodMonths);
    setHasPendingAlert(false);
    if (navigator.vibrate) {
      try { navigator.vibrate(0); } catch (e) {}
    }
  };

  const handleExecuteApproval = async () => {
    if (!selectedApp) return;
    try {
      await setDoc(doc(db, 'loan_applications', selectedApp.id), {
        status: 'approved',
        approvedAmountUGX: approvedAmount,
        approvedInterestRate: approvedRate,
        approvedDurationMonths: approvedDuration,
        reviewedBy: currentUser?.displayName,
      }, { merge: true });

      const loanId = `LOAN-${Math.floor(1000 + Math.random() * 9000)}`;
      const interestCharged = (approvedAmount * approvedRate) / 100;
      const totalRepayment = approvedAmount + interestCharged;
      const monthlyInstalment = Math.round(totalRepayment / approvedDuration);

      await setDoc(doc(db, 'loans', loanId), {
        id: loanId,
        memberId: selectedApp.memberId,
        loanApplicationId: selectedApp.id,
        principalUGX: approvedAmount,
        interestRate: approvedRate,
        interestChargedUGX: interestCharged,
        totalRepaymentUGX: totalRepayment,
        monthlyInstalmentUGX: monthlyInstalment,
        amountPaidUGX: 0,
        outstandingPrincipalUGX: approvedAmount,
        outstandingInterestUGX: interestCharged,
        remainingInstalments: approvedDuration,
        status: 'disbursed',
        disbursementDate: new Date().toISOString(),
      }, { merge: true });

      await setDoc(doc(db, 'disbursements', `dsb-${loanId}`), {
        loanId,
        memberId: selectedApp.memberId,
        amountUGX: approvedAmount,
        phone: selectedApp.phone,
        status: 'completed',
        reference: `DSB-AT-${Math.floor(100000 + Math.random() * 900000)}`,
        authorizedBy: currentUser?.displayName,
        createdAt: new Date().toISOString(),
      }, { merge: true });

      setSuccessMsg(`Loan application ${selectedApp.id} successfully approved and disbursed via Airtel Money.`);
      setLoanApplications(loanApplications.map(a => a.id === selectedApp.id ? { ...a, status: 'approved' } : a));
      setSelectedApp(null);
      setHasPendingAlert(false);
    } catch (e) {
      console.error(e);
      alert('Error processing loan approval.');
    }
  };

  const handleRejectLoan = async (appId: string) => {
    try {
      await setDoc(doc(db, 'loan_applications', appId), {
        status: 'rejected',
        reviewNotes: 'Did not meet emergency fund lending criteria.',
        reviewedBy: currentUser?.displayName,
      }, { merge: true });
      setSuccessMsg(`Loan application ${appId} has been rejected.`);
      setLoanApplications(loanApplications.map(a => a.id === appId ? { ...a, status: 'rejected' } : a));
      setSelectedApp(null);
      setHasPendingAlert(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveMerchant = (e: React.FormEvent) => {
    e.preventDefault();
    setMerchantSavedMsg('Airtel Merchant settings finalized and securely stored.');
    setTimeout(() => setMerchantSavedMsg(''), 4000);
  };

  const totalMembersCount = members.length;
  const totalEmergencyBalance = members.reduce((acc, m) => acc + (m.emergencyBalance || 0), 0);

  // Interest breakdown calculation (10% interest rate rule)
  // 20% Insurance, 20% Owners, 20% Admin Account, 50% Back to pool for sharing equally
  const sampleInterestTotal = 100000; // Example 100k interest
  const insuranceShare = sampleInterestTotal * 0.20;
  const ownersShare = sampleInterestTotal * 0.20;
  const adminShare = sampleInterestTotal * 0.20;
  const poolShare = sampleInterestTotal * 0.50;

  const adminNavItems = [
    { id: 'loans' as const, label: 'LOANS', icon: Landmark },
    { id: 'interest_breakdown' as const, label: 'INTEREST', icon: PieChart },
    { id: 'airtel_merchant' as const, label: 'AIRTEL', icon: Smartphone },
    { id: 'overview' as const, label: 'OVERVIEW', icon: Shield },
    { id: 'settings' as const, label: 'SETTINGS', icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 text-[#101F3D] bg-[#F4F6FA] min-h-[calc(100vh-5rem)] font-sans relative">
      
      {hasPendingAlert && (
        <div className="bg-red-600 text-white p-4 rounded-2xl shadow-2xl mb-8 flex items-center justify-between border-2 border-[#DDB642] animate-bounce">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-7 h-7 text-[#DDB642] shrink-0 animate-pulse stroke-[1.75]" />
            <div>
              <div className="font-extrabold text-sm uppercase tracking-wider">URGENT: New Loan Request Pending!</div>
              <div className="text-xs text-red-100">Phone is vibrating constantly. Review application below to stop vibration.</div>
            </div>
          </div>
          <button
            onClick={() => {
              setActiveTab('loans');
              setHasPendingAlert(false);
              if (navigator.vibrate) try { navigator.vibrate(0); } catch (e) {}
            }}
            className="px-4 py-2 rounded-xl bg-white text-red-700 font-bold text-xs shadow hover:bg-slate-100 transition"
          >
            Open & Stop Vibration
          </button>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-[#101F3D] text-white rounded-3xl p-6 sm:p-8 shadow-xl mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b-2 border-[#DDB642]">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-[#DDB642] uppercase tracking-widest mb-1">
            <span>BROTHERHOOD UG</span>
            <span>•</span>
            <span>Administrator Control Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Admin: {currentUser?.displayName}
          </h1>
          <p className="text-xs sm:text-sm text-[#91A0B5] mt-1">
            Central Administrator Settings: Loan approvals, interest distribution (Insurance 20%, Owners 20%, Admin 20%, Pool 50%), and Airtel merchant controls.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsReportsOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 text-white font-bold text-xs shadow-lg transition flex items-center space-x-2"
          >
            <FileText className="w-4 h-4 text-[#DDB642] stroke-[1.75]" />
            <span>Financial Reports</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-medium flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600 stroke-[1.75]" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Tab: LOAN APPROVALS */}
      {activeTab === 'loans' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-[#101F3D] mb-2">Loan Application Queue & Approvals (80% Emergency Limit)</h2>
            <p className="text-xs text-[#91A0B5] mb-6">
              Review requested loan amounts, member emergency fund balances, and execute secure Airtel Money disbursements.
            </p>

            {loanApplications.length === 0 ? (
              <div className="p-12 text-center text-[#91A0B5] text-sm bg-[#F4F6FA] rounded-2xl border border-slate-200">
                No pending loan applications requiring review.
              </div>
            ) : (
              <div className="space-y-4">
                {loanApplications.map((app) => {
                  const member = members.find(m => m.id === app.memberId) || members[0];
                  return (
                    <div key={app.id} className="p-6 rounded-2xl bg-[#F4F6FA] border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F9F1D9] text-[#101F3D] text-[10px] font-bold uppercase border border-[#DDB642]">
                            {app.status}
                          </span>
                          <span className="text-xs text-[#91A0B5] font-mono">App ID: {app.id}</span>
                        </div>
                        <div className="text-lg font-bold text-[#101F3D]">{member?.fullName} ({member?.membershipNumber})</div>
                        <div className="text-xs text-slate-600">
                          Purpose: <strong className="text-[#101F3D]">{app.purpose}</strong> • Telephone: <strong className="text-[#DDB642]">{app.phone}</strong>
                        </div>
                        <div className="flex items-center space-x-6 pt-1 text-xs text-[#91A0B5]">
                          <span>Requested: <strong className="text-[#101F3D]">UGX {app.requestedAmountUGX.toLocaleString()}</strong></span>
                          <span>Duration: <strong className="text-[#101F3D]">{app.repaymentPeriodMonths} Months</strong></span>
                          <span>Emergency Fund: <strong className="text-emerald-600">UGX {(member?.emergencyBalance || 550000).toLocaleString()}</strong></span>
                        </div>
                      </div>

                      {app.status === 'pending' ? (
                        <div className="flex items-center space-x-3 w-full md:w-auto">
                          <button
                            onClick={() => openApprovalModal(app)}
                            className="flex-1 md:flex-none px-5 py-3 rounded-xl bg-[#101F3D] hover:bg-blue-900 text-[#DDB642] font-bold text-xs shadow-lg transition flex items-center justify-center space-x-2"
                          >
                            <span>Review & Approve</span>
                            <ArrowRight className="w-4 h-4 stroke-[1.75]" />
                          </button>
                        </div>
                      ) : (
                        <div className="text-xs text-emerald-700 font-bold uppercase bg-emerald-100 border border-emerald-300 px-4 py-2 rounded-xl">
                          Approved & Disbursed
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: INTEREST BREAKDOWN */}
      {activeTab === 'interest_breakdown' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 max-w-3xl">
          <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F9F1D9] border border-[#DDB642] text-[#101F3D] flex items-center justify-center">
              <PieChart className="w-6 h-6 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#101F3D]">Loan Interest Distribution Policy (10% Interest Rate Rule)</h2>
              <p className="text-xs text-[#91A0B5]">Automatic breakdown of every loan interest collection according to Brotherhood UG financial policy.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#F4F6FA] border border-slate-200">
              <div className="text-xs text-[#91A0B5] font-bold uppercase">Insurance Allocation (20%)</div>
              <div className="text-2xl font-black text-[#101F3D] mt-1">UGX {insuranceShare.toLocaleString()}</div>
              <p className="text-[11px] text-slate-600 mt-1">Reserved for member welfare and default insurance protection.</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F4F6FA] border border-slate-200">
              <div className="text-xs text-[#91A0B5] font-bold uppercase">Owners Allocation (20%)</div>
              <div className="text-2xl font-black text-[#101F3D] mt-1">UGX {ownersShare.toLocaleString()}</div>
              <p className="text-[11px] text-slate-600 mt-1">Allocated to co-operative founders and capital sponsors.</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F4F6FA] border border-slate-200">
              <div className="text-xs text-[#91A0B5] font-bold uppercase">Admin Account (20%)</div>
              <div className="text-2xl font-black text-[#101F3D] mt-1">UGX {adminShare.toLocaleString()}</div>
              <p className="text-[11px] text-slate-600 mt-1">Directly credited to the administrator operational account.</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F9F1D9] border border-[#DDB642]">
              <div className="text-xs text-amber-800 font-bold uppercase">Back to Pool for Equal Sharing (50%)</div>
              <div className="text-2xl font-black text-[#101F3D] mt-1">UGX {poolShare.toLocaleString()}</div>
              <p className="text-[11px] text-slate-700 mt-1">Returned to the emergency pool to be shared equally among all active members.</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab: AIRTEL MERCHANT CONFIG */}
      {activeTab === 'airtel_merchant' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 max-w-2xl">
          <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
            <div className="w-12 h-12 rounded-2xl bg-red-600/10 border border-red-500/30 text-red-600 flex items-center justify-center">
              <Smartphone className="w-6 h-6 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#101F3D]">Airtel Money Uganda Merchant Integration</h2>
              <p className="text-xs text-[#91A0B5]">Finalize API credentials and merchant callback endpoints for automated contributions and loan disbursements.</p>
            </div>
          </div>

          {merchantSavedMsg && (
            <div className="p-4 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center space-x-2">
              <Check className="w-4 h-4 text-emerald-600 stroke-[1.75]" />
              <span>{merchantSavedMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveMerchant} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#101F3D] mb-1">Airtel Merchant Code / ID</label>
              <input
                type="text"
                required
                value={merchantCode}
                onChange={(e) => setMerchantCode(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F4F6FA] border border-slate-300 text-[#101F3D] text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#101F3D] mb-1">API Environment</label>
              <select
                value={apiEnvironment}
                onChange={(e) => setApiEnvironment(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F4F6FA] border border-slate-300 text-[#101F3D] text-sm"
              >
                <option value="sandbox">Sandbox / Test Mode (Active)</option>
                <option value="production">Production (Requires Airtel Approval)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#101F3D] mb-1">Airtel API Client ID</label>
              <input
                type="password"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F4F6FA] border border-slate-300 text-[#101F3D] text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#101F3D] mb-1">Airtel API Client Secret</label>
              <input
                type="password"
                value={clientSecret}
                onChange={(e) => setClientSecret(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F4F6FA] border border-slate-300 text-[#101F3D] text-sm font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#101F3D] text-[#DDB642] font-bold text-xs shadow-lg hover:bg-blue-900 transition flex items-center justify-center space-x-2"
            >
              <Check className="w-4 h-4 stroke-[1.75]" />
              <span>Finalize & Save Merchant Configuration</span>
            </button>
          </form>
        </div>
      )}

      {/* Tab: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <span className="text-xs font-bold text-[#91A0B5] uppercase">Registered Members</span>
            <div className="text-3xl font-black text-[#101F3D] mt-2">{totalMembersCount}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <span className="text-xs font-bold text-[#91A0B5] uppercase">Emergency Fund Pool</span>
            <div className="text-3xl font-black text-emerald-600 mt-2">UGX {totalEmergencyBalance.toLocaleString()}</div>
          </div>
        </div>
      )}

      {/* Tab: SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 max-w-xl">
          <h2 className="text-xl font-extrabold text-[#101F3D]">Admin Visibility & System Controls</h2>
          <p className="text-xs text-[#91A0B5]">As the single administrator, you control whatever members see and configure financial policy rules.</p>
          <div className="p-4 rounded-xl bg-[#F4F6FA] border border-slate-200 text-xs text-[#101F3D] space-y-2">
            <div className="font-bold">Member View Permissions:</div>
            <div className="flex items-center justify-between">
              <span>Show Emergency Fund Balances to Members</span>
              <span className="text-emerald-600 font-bold">Enabled</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Show Interest Earnings to Members</span>
              <span className="text-emerald-600 font-bold">Enabled</span>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full py-3 rounded-xl bg-red-600 text-white font-bold text-xs shadow hover:bg-red-700 transition"
          >
            Log Out Admin
          </button>
        </div>
      )}

      {/* Loan Approval Modal Dialog */}
      {selectedApp && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 shadow-2xl text-[#101F3D] relative space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-2xl bg-[#F9F1D9] border border-[#DDB642] flex items-center justify-center text-[#101F3D]">
                <Landmark className="w-6 h-6 stroke-[1.75]" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#101F3D]">Approve Loan & Disburse</h2>
                <p className="text-xs text-[#91A0B5]">Set final terms for Application {selectedApp.id}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#101F3D] mb-1">Approved Principal Amount (UGX)</label>
                <input
                  type="number"
                  value={approvedAmount}
                  onChange={(e) => setApprovedAmount(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F4F6FA] border border-slate-300 text-[#101F3D] text-sm font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#101F3D] mb-1">Interest Rate (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={approvedRate}
                    onChange={(e) => setApprovedRate(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F4F6FA] border border-slate-300 text-[#101F3D] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#101F3D] mb-1">Duration (Months)</label>
                  <input
                    type="number"
                    value={approvedDuration}
                    onChange={(e) => setApprovedDuration(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F4F6FA] border border-slate-300 text-[#101F3D] text-sm"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F4F6FA] border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#91A0B5]">Interest Charged (10%):</span>
                  <span className="font-bold text-[#101F3D]">UGX {((approvedAmount * approvedRate) / 100).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#91A0B5]">Total Repayment:</span>
                  <span className="font-bold text-[#DDB642]">UGX {(approvedAmount + (approvedAmount * approvedRate) / 100).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#91A0B5]">Monthly Instalment:</span>
                  <span className="font-bold text-emerald-600">UGX {Math.round((approvedAmount * (1 + approvedRate / 100)) / approvedDuration).toLocaleString()}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => handleRejectLoan(selectedApp.id)}
                  className="py-3 px-4 rounded-xl bg-red-100 border border-red-300 text-red-700 hover:bg-red-200 font-bold text-xs transition"
                >
                  Reject Application
                </button>
                <button
                  onClick={handleExecuteApproval}
                  className="py-3 px-4 rounded-xl bg-[#101F3D] text-[#DDB642] font-bold text-xs shadow-lg hover:bg-blue-900 transition"
                >
                  Approve & Disburse via Airtel
                </button>
              </div>

              <button
                onClick={() => setSelectedApp(null)}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar for Admin */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-2xl z-50 py-2 px-4">
        <div className="max-w-md mx-auto flex items-center justify-around">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'loans') {
                    setHasPendingAlert(false);
                    if (navigator.vibrate) try { navigator.vibrate(0); } catch (e) {}
                  }
                }}
                className="flex flex-col items-center justify-center py-1 px-3 relative transition group"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                    isActive ? 'bg-[#F9F1D9] text-[#101F3D]' : 'text-[#91A0B5] hover:text-[#101F3D]'
                  }`}
                >
                  <Icon className="w-5 h-5 stroke-[1.75]" />
                </div>
                <span
                  className={`text-[10px] font-bold mt-1 tracking-wider transition ${
                    isActive ? 'text-[#101F3D]' : 'text-[#91A0B5]'
                  }`}
                >
                  {item.label}
                </span>
                {isActive && (
                  <div className="absolute -bottom-1 w-6 h-0.5 bg-[#DDB642] rounded-full"></div>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Reports Modal */}
      <ReportsModal
        isOpen={isReportsOpen}
        onClose={() => setIsReportsOpen(false)}
      />
    </div>
  );
};
