/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Landmark, Smartphone, FileText, CheckCircle, Shield, Wallet 
} from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Payment } from '../types';
import { ReportsModal } from './ReportsModal';

export const TreasurerDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'payments' | 'contributions' | 'repayments' | 'reconciliation'>('payments');
  const [payments, setPayments] = useState<Payment[]>([
    { id: 'p1', memberId: 'm1', type: 'emergency_contribution', amountUGX: 100000, phone: '+256 772 123456', reference: 'AT-UGX-849201', status: 'success', provider: 'airtel_money', createdAt: new Date().toISOString() },
  ]);
  const [isReportsOpen, setIsReportsOpen] = useState(false);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const snap = await getDocs(collection(db, 'payments'));
        const list: Payment[] = [];
        snap.forEach(d => list.push({ id: d.id, ...d.data() } as Payment));
        if (list.length > 0) setPayments(list);
      } catch (e) {
        console.warn('Treasurer fetch warning:', e);
      }
    };
    fetchPayments();
  }, []);

  const totalPaymentsAmount = payments.reduce((acc, p) => acc + (p.amountUGX || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-slate-900">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-amber-300 uppercase tracking-widest mb-1">
            <span>BROTHERHOOD UG</span>
            <span>•</span>
            <span>Treasurer Financial Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Treasurer: {currentUser?.displayName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Monitor verified emergency contributions, reconcile Airtel payment records, and track loan repayments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsReportsOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-blue-950 font-bold text-xs shadow-lg transition flex items-center space-x-2"
          >
            <FileText className="w-4 h-4" />
            <span>Financial Statements</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex overflow-x-auto space-x-2 pb-4 mb-6 border-b border-slate-200">
        {[
          { id: 'payments', label: 'Airtel Payment Records', icon: Smartphone },
          { id: 'contributions', label: 'Emergency Fund Monitoring', icon: Shield },
          { id: 'repayments', label: 'Loan Repayment Tracking', icon: Landmark },
          { id: 'reconciliation', label: 'Monthly Reconciliation', icon: CheckCircle },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                isActive
                  ? 'bg-amber-500 text-blue-950 shadow-lg shadow-amber-500/20'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab: PAYMENTS */}
      {activeTab === 'payments' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-blue-950">Verified Airtel Money Payments</h2>
              <p className="text-xs text-slate-500">Emergency fund contributions and loan repayments via Airtel Uganda API sandbox.</p>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Total Verified</div>
              <div className="text-xl font-black text-amber-600">UGX {totalPaymentsAmount.toLocaleString()}</div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase">
                  <th className="pb-3 px-4">Date</th>
                  <th className="pb-3 px-4">Reference</th>
                  <th className="pb-3 px-4">Type</th>
                  <th className="pb-3 px-4">Telephone</th>
                  <th className="pb-3 px-4 text-right">Amount (UGX)</th>
                  <th className="pb-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4 text-slate-600">{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td className="py-3.5 px-4 font-mono text-amber-600">{p.reference}</td>
                    <td className="py-3.5 px-4 uppercase font-bold text-blue-950">{p.type}</td>
                    <td className="py-3.5 px-4 text-slate-600">{p.phone}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-blue-950">UGX {p.amountUGX.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase">
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reports Modal */}
      <ReportsModal
        isOpen={isReportsOpen}
        onClose={() => setIsReportsOpen(false)}
      />
    </div>
  );
};
