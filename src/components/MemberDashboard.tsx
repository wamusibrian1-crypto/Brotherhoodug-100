/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Shield, Landmark, CreditCard, FileText, Smartphone, User, Wallet, ArrowRight, CheckCircle, TrendingUp, Check, Home, LogOut 
} from 'lucide-react';
import { db } from '../firebase';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { Member, FinancialTransaction, Loan, LoanApplication } from '../types';
import { AirtelPaymentModal } from './AirtelPaymentModal';
import { LoanApplicationModal } from './LoanApplicationModal';
import { ReportsModal } from './ReportsModal';

export const MemberDashboard: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'emergency' | 'loans' | 'transactions' | 'profile'>('overview');
  
  const [memberData, setMemberData] = useState<Member>({
    id: currentUser?.uid || 'm1',
    userId: currentUser?.uid || 'u1',
    fullName: currentUser?.displayName || 'Ronald Mugisha',
    membershipNumber: currentUser?.membershipNumber || 'BUG-1001',
    phone: currentUser?.phone || '+256 772 123456',
    email: currentUser?.email || 'ronald@brotherhood.ug',
    nationalId: currentUser?.nationalId || 'CM12345678ABCD',
    status: 'active',
    registrationDate: '2025-01-15',
    emergencyBalance: 550000,
    outstandingLoanBalance: 0,
    monthlyRepayment: 0,
  });

  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loanApplications, setLoanApplications] = useState<LoanApplication[]>([]);
  const [isAirtelOpen, setIsAirtelOpen] = useState(false);
  const [airtelDefaultType, setAirtelDefaultType] = useState<'emergency_contribution' | 'loan_repayment'>('emergency_contribution');
  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);
  const [isReportsOpen, setIsReportsOpen] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    const fetchData = async () => {
      try {
        const memberRef = doc(db, 'members', currentUser.uid);
        const memberSnap = await getDoc(memberRef);
        if (memberSnap.exists()) {
          setMemberData({ id: memberSnap.id, ...memberSnap.data() } as Member);
        }

        const txQ = query(collection(db, 'transactions'), where('memberId', '==', currentUser.uid));
        const txSnap = await getDocs(txQ);
        const txList: FinancialTransaction[] = [];
        txSnap.forEach(d => txList.push({ id: d.id, ...d.data() } as FinancialTransaction));
        if (txList.length > 0) {
          setTransactions(txList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        } else {
          setTransactions([
            { id: 't1', memberId: currentUser.uid, type: 'Emergency Fund Contribution', amountUGX: 100000, date: new Date().toISOString(), reference: 'AT-UGX-948201', status: 'successful', accountType: 'emergency' },
          ]);
        }

        const loanQ = query(collection(db, 'loans'), where('memberId', '==', currentUser.uid));
        const loanSnap = await getDocs(loanQ);
        const loanList: Loan[] = [];
        loanSnap.forEach(d => loanList.push({ id: d.id, ...d.data() } as Loan));
        setLoans(loanList);

        const appQ = query(collection(db, 'loan_applications'), where('memberId', '==', currentUser.uid));
        const appSnap = await getDocs(appQ);
        const appList: LoanApplication[] = [];
        appSnap.forEach(d => appList.push({ id: d.id, ...d.data() } as LoanApplication));
        setLoanApplications(appList);
      } catch (e) {
        console.warn('Member fetch warning:', e);
      }
    };
    fetchData();
  }, [currentUser]);

  const latestTransaction = transactions[0] || { type: 'None', amountUGX: 0, date: new Date().toISOString(), reference: 'N/A', status: 'N/A' };
  const latestApp = loanApplications[0] || { status: 'No active application' };

  const bottomNavItems = [
    { id: 'overview' as const, label: 'HOME', icon: Home },
    { id: 'emergency' as const, label: 'SAVINGS', icon: Shield },
    { id: 'loans' as const, label: 'LOANS', icon: Landmark },
    { id: 'transactions' as const, label: 'HISTORY', icon: CreditCard },
    { id: 'profile' as const, label: 'MORE', icon: User },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 text-[#101F3D] bg-[#F4F6FA] min-h-[calc(100vh-5rem)] font-sans relative">
      
      {/* Top Banner */}
      <div className="bg-[#101F3D] text-white rounded-3xl p-6 sm:p-8 shadow-xl mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b-2 border-[#DDB642]">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-[#DDB642] uppercase tracking-widest mb-1">
            <span>BROTHERHOOD UG</span>
            <span>•</span>
            <span>Member Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {memberData.fullName}
          </h1>
          <p className="text-xs sm:text-sm text-[#91A0B5] mt-1">
            Membership ID: <strong className="text-[#DDB642] font-mono">{memberData.membershipNumber}</strong> • Emergency Fund & Loans Platform
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsReportsOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 text-white font-bold text-xs shadow-lg transition flex items-center space-x-2"
          >
            <FileText className="w-4 h-4 text-[#DDB642] stroke-[1.75]" />
            <span>Download Statement</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <div className="text-xs font-bold text-[#91A0B5] uppercase mb-1">Total Emergency Fund</div>
          <div className="text-2xl font-black text-[#101F3D]">UGX {memberData.emergencyBalance.toLocaleString()}</div>
          <div className="text-xs text-emerald-600 mt-1 font-medium">Verified welfare contributions</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <div className="text-xs font-bold text-[#91A0B5] uppercase mb-1">Outstanding Loan Balance</div>
          <div className="text-2xl font-black text-[#101F3D]">UGX {memberData.outstandingLoanBalance.toLocaleString()}</div>
          <div className="text-xs text-[#DDB642] mt-1 font-medium">10% standard interest rate</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <div className="text-xs font-bold text-[#91A0B5] uppercase mb-1">Latest Transaction</div>
          <div className="text-sm font-bold text-[#101F3D] truncate">{latestTransaction.type}</div>
          <div className="text-xs text-[#91A0B5] mt-1">UGX {Number(latestTransaction.amountUGX || 0).toLocaleString()} • {latestTransaction.status}</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <div className="text-xs font-bold text-[#91A0B5] uppercase mb-1">Loan Application Status</div>
          <div className="text-sm font-bold text-[#101F3D] uppercase">{latestApp.status}</div>
          <div className="text-xs text-[#91A0B5] mt-1">Checked in real-time</div>
        </div>
      </div>

      {/* Tab: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-[#101F3D] mb-4">Quick Actions & Services</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              
              <button
                onClick={() => { setAirtelDefaultType('emergency_contribution'); setIsAirtelOpen(true); }}
                className="p-6 rounded-2xl bg-[#F4F6FA] border border-slate-200 hover:border-[#DDB642] transition text-left flex flex-col justify-between group"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#F9F1D9] text-[#101F3D] flex items-center justify-center font-bold mb-4">
                    <Shield className="w-6 h-6 stroke-[1.75]" />
                  </div>
                  <h3 className="text-base font-bold text-[#101F3D]">Contribute Emergency Fund</h3>
                  <p className="text-xs text-[#91A0B5] mt-1">Make secure contributions via Airtel Money Uganda.</p>
                </div>
                <div className="mt-6 flex items-center justify-between text-xs font-bold text-[#101F3D]">
                  <span>Deposit Now</span>
                  <ArrowRight className="w-4 h-4 text-[#91A0B5] group-hover:translate-x-1 transition" />
                </div>
              </button>

              <button
                onClick={() => setIsLoanModalOpen(true)}
                className="p-6 rounded-2xl bg-[#F4F6FA] border border-slate-200 hover:border-[#DDB642] transition text-left flex flex-col justify-between group"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#F9F1D9] text-[#101F3D] flex items-center justify-center font-bold mb-4">
                    <Landmark className="w-6 h-6 stroke-[1.75]" />
                  </div>
                  <h3 className="text-base font-bold text-[#101F3D]">Apply for a Loan</h3>
                  <p className="text-xs text-[#91A0B5] mt-1">Flexible borrowing up to 80% of your emergency fund.</p>
                </div>
                <div className="mt-6 flex items-center justify-between text-xs font-bold text-[#101F3D]">
                  <span>Start Application</span>
                  <ArrowRight className="w-4 h-4 text-[#91A0B5] group-hover:translate-x-1 transition" />
                </div>
              </button>

              <button
                onClick={() => { setAirtelDefaultType('loan_repayment'); setIsAirtelOpen(true); }}
                className="p-6 rounded-2xl bg-[#F4F6FA] border border-slate-200 hover:border-[#DDB642] transition text-left flex flex-col justify-between group"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#F9F1D9] text-[#101F3D] flex items-center justify-center font-bold mb-4">
                    <Smartphone className="w-6 h-6 stroke-[1.75]" />
                  </div>
                  <h3 className="text-base font-bold text-[#101F3D]">Repay Loan</h3>
                  <p className="text-xs text-[#91A0B5] mt-1">Pay loan instalments directly via Airtel Money.</p>
                </div>
                <div className="mt-6 flex items-center justify-between text-xs font-bold text-[#101F3D]">
                  <span>Repay Now</span>
                  <ArrowRight className="w-4 h-4 text-[#91A0B5] group-hover:translate-x-1 transition" />
                </div>
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Tab: EMERGENCY */}
      {activeTab === 'emergency' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#101F3D]">Emergency Fund Contributions</h2>
              <p className="text-xs text-[#91A0B5]">Track your welfare contributions and safety net balance.</p>
            </div>
            <button
              onClick={() => { setAirtelDefaultType('emergency_contribution'); setIsAirtelOpen(true); }}
              className="px-5 py-3 rounded-xl bg-[#101F3D] text-[#DDB642] font-bold text-xs shadow transition flex items-center space-x-2"
            >
              <Smartphone className="w-4 h-4 stroke-[1.75]" />
              <span>Contribute via Airtel Money</span>
            </button>
          </div>

          <div className="p-8 rounded-2xl bg-[#F4F6FA] border border-slate-200 flex items-center justify-between">
            <div>
              <div className="text-xs text-[#91A0B5] uppercase font-bold">Emergency Fund Balance</div>
              <div className="text-3xl font-black text-[#101F3D] mt-1">UGX {memberData.emergencyBalance.toLocaleString()}</div>
              <p className="text-xs text-slate-600 mt-2">Secured for immediate emergency welfare and member support.</p>
            </div>
            <Shield className="w-16 h-16 text-emerald-600 opacity-80 stroke-[1.5]" />
          </div>
        </div>
      )}

      {/* Tab: LOANS */}
      {activeTab === 'loans' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#101F3D]">My Loans & Repayments</h2>
              <p className="text-xs text-[#91A0B5]">Borrowing at 10% interest, evaluated on your emergency fund contributions.</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setIsLoanModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-[#101F3D] text-[#DDB642] font-bold text-xs transition"
              >
                Apply for Loan
              </button>
              <button
                onClick={() => { setAirtelDefaultType('loan_repayment'); setIsAirtelOpen(true); }}
                className="px-4 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs transition"
              >
                Repay Loan
              </button>
            </div>
          </div>

          {loans.length === 0 ? (
            <div className="p-12 text-center text-[#91A0B5] text-sm bg-[#F4F6FA] rounded-2xl border border-slate-200">
              You currently have no active loan.
            </div>
          ) : (
            <div className="space-y-4">
              {loans.map(l => (
                <div key={l.id} className="p-6 rounded-2xl bg-[#F4F6FA] border border-slate-200 flex justify-between items-center">
                  <div>
                    <div className="text-xs font-bold text-amber-600">Loan ID: {l.id}</div>
                    <div className="text-lg font-black text-[#101F3D] mt-1">Principal: UGX {l.principalUGX.toLocaleString()}</div>
                    <div className="text-xs text-slate-600">Monthly Instalment: UGX {l.monthlyInstalmentUGX.toLocaleString()} • Status: <span className="text-emerald-600 font-bold uppercase">{l.status}</span></div>
                  </div>
                  <button
                    onClick={() => { setAirtelDefaultType('loan_repayment'); setIsAirtelOpen(true); }}
                    className="px-4 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs transition"
                  >
                    Repay Instalment
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: TRANSACTIONS */}
      {activeTab === 'transactions' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-xl font-extrabold text-[#101F3D]">Transaction Ledger</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[#91A0B5] uppercase">
                  <th className="pb-3 px-4">Date</th>
                  <th className="pb-3 px-4">Type</th>
                  <th className="pb-3 px-4">Reference</th>
                  <th className="pb-3 px-4 text-right">Amount (UGX)</th>
                  <th className="pb-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map(tx => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4 text-slate-600">{new Date(tx.date).toLocaleDateString()}</td>
                    <td className="py-3.5 px-4 font-bold text-[#101F3D]">{tx.type}</td>
                    <td className="py-3.5 px-4 font-mono text-amber-600">{tx.reference}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#101F3D]">UGX {tx.amountUGX.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase">
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: PROFILE */}
      {activeTab === 'profile' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 max-w-xl">
          <h2 className="text-xl font-extrabold text-[#101F3D]">My Profile & Account Details</h2>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between p-4 rounded-xl bg-[#F4F6FA]">
              <span className="text-[#91A0B5]">Full Name</span>
              <span className="font-bold text-[#101F3D]">{memberData.fullName}</span>
            </div>
            <div className="flex justify-between p-4 rounded-xl bg-[#F4F6FA]">
              <span className="text-[#91A0B5]">Membership Number</span>
              <span className="font-bold text-amber-600 font-mono">{memberData.membershipNumber}</span>
            </div>
            <div className="flex justify-between p-4 rounded-xl bg-[#F4F6FA]">
              <span className="text-[#91A0B5]">Airtel Telephone</span>
              <span className="font-bold text-[#101F3D]">{memberData.phone}</span>
            </div>
            <div className="flex justify-between p-4 rounded-xl bg-[#F4F6FA]">
              <span className="text-[#91A0B5]">Membership Status</span>
              <span className="font-bold text-emerald-600 uppercase">{memberData.status}</span>
            </div>
            <button
              onClick={logout}
              className="w-full mt-4 py-3 rounded-xl bg-red-600 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow hover:bg-red-700 transition"
            >
              <span>Log Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar with Horizontal Scrolling/Static Icons */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-2xl z-50 py-2 px-4">
        <div className="max-w-md mx-auto flex items-center justify-around">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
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

      {/* Modals */}
      <AirtelPaymentModal
        isOpen={isAirtelOpen}
        onClose={() => setIsAirtelOpen(false)}
        defaultType={airtelDefaultType}
      />
      <LoanApplicationModal
        isOpen={isLoanModalOpen}
        onClose={() => setIsLoanModalOpen(false)}
      />
      <ReportsModal
        isOpen={isReportsOpen}
        onClose={() => setIsReportsOpen(false)}
      />
    </div>
  );
};
