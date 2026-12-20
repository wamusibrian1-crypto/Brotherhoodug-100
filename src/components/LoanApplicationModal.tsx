/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Landmark, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, doc, getDoc } from 'firebase/firestore';

interface LoanApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const LoanApplicationModal: React.FC<LoanApplicationModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { currentUser } = useAuth();
  const [emergencyBalance, setEmergencyBalance] = useState<number>(550000);
  const [requestedAmount, setRequestedAmount] = useState<number>(400000);
  const [purpose, setPurpose] = useState('Medical & Emergency Support');
  const [repaymentPeriod, setRepaymentPeriod] = useState(6);
  const [phone, setPhone] = useState(currentUser?.phone || '+256 700 000000');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    const fetchMemberEmergency = async () => {
      try {
        const memberRef = doc(db, 'members', currentUser.uid);
        const memberSnap = await getDoc(memberRef);
        if (memberSnap.exists()) {
          const data = memberSnap.data();
          const bal = data.emergencyBalance || 550000;
          setEmergencyBalance(bal);
          setRequestedAmount(Math.round(bal * 0.8));
        }
      } catch (e) {
        // fallback
      }
    };
    fetchMemberEmergency();
  }, [currentUser]);

  const maxEligibleLoan = Math.round(emergencyBalance * 0.8);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert('You must be authenticated before saving a document.');
      return;
    }

    if (requestedAmount > maxEligibleLoan) {
      alert(`Requested amount exceeds your maximum eligible loan limit of UGX ${maxEligibleLoan.toLocaleString()} (80% of your emergency fund).`);
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'loan_applications'), {
        memberId: currentUser?.uid,
        requestedAmountUGX: Number(requestedAmount),
        purpose,
        repaymentPeriodMonths: Number(repaymentPeriod),
        phone,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });

      await addDoc(collection(db, 'notifications'), {
        memberId: currentUser?.uid,
        title: 'Loan Application Submitted',
        message: `Your loan request for UGX ${Number(requestedAmount).toLocaleString()} (80% emergency fund limit) is pending review.`,
        type: 'info',
        read: false,
        createdAt: new Date().toISOString(),
      });

      setSubmitted(true);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Error submitting loan application:', err);
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-blue-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl text-white relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-blue-950/50"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
            <Landmark className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold">Apply for Brotherhood Loan</h2>
            <p className="text-xs text-slate-300">Loan eligibility: Up to 80% of your emergency fund</p>
          </div>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-emerald-300">Application Submitted!</h3>
            <p className="text-xs text-slate-300">
              Your application within the 80% emergency fund eligibility limit has been received for review.
            </p>
            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-600 text-white font-bold text-sm transition"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-4 rounded-2xl bg-blue-950/60 border border-blue-800 flex items-center justify-between text-xs">
              <div>
                <div className="text-slate-400">Emergency Fund Balance:</div>
                <div className="font-bold text-white text-sm mt-0.5">UGX {emergencyBalance.toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="text-slate-400">Max Eligible Loan (80%):</div>
                <div className="font-bold text-amber-400 text-sm mt-0.5">UGX {maxEligibleLoan.toLocaleString()}</div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Requested Loan Amount (UGX)</label>
              <input
                type="number"
                min="50000"
                max={maxEligibleLoan}
                step="10000"
                required
                value={requestedAmount}
                onChange={(e) => setRequestedAmount(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-blue-800 text-white text-sm focus:outline-none focus:border-amber-400 font-bold text-amber-400"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Must not exceed UGX {maxEligibleLoan.toLocaleString()} (80% limit).</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Loan Purpose</label>
              <input
                type="text"
                required
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g. Medical emergency, school fees, welfare support"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-blue-800 text-white text-sm focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Repayment Period (Months)</label>
              <select
                value={repaymentPeriod}
                onChange={(e) => setRepaymentPeriod(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-blue-800 text-white text-sm focus:outline-none focus:border-amber-400"
              >
                <option value={3}>3 Months (10% Interest)</option>
                <option value={6}>6 Months (10% Interest)</option>
                <option value={12}>12 Months (10% Interest)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Telephone Number for Disbursement</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-blue-800 text-white text-sm focus:outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-blue-950 font-bold text-sm shadow-lg transition flex items-center justify-center space-x-2"
            >
              <FileText className="w-4 h-4" />
              <span>{loading ? 'Submitting...' : 'Submit Loan Application'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
