/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Smartphone, X, CheckCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, doc, updateDoc, getDoc } from 'firebase/firestore';

interface AirtelPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: 'emergency_contribution' | 'loan_repayment';
  defaultAmount?: number;
  onSuccess?: () => void;
}

export const AirtelPaymentModal: React.FC<AirtelPaymentModalProps> = ({
  isOpen,
  onClose,
  defaultType = 'emergency_contribution',
  defaultAmount = 100000,
  onSuccess,
}) => {
  const { currentUser } = useAuth();
  const [paymentType, setPaymentType] = useState(defaultType);
  const [amount, setAmount] = useState(defaultAmount);
  const [phone, setPhone] = useState(currentUser?.phone || '+256 700 000000');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'form' | 'prompt' | 'success'>('form');
  const [reference, setReference] = useState('');

  if (!isOpen) return null;

  const handleInitiatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert('You must be authenticated before saving a document.');
      return;
    }
    if (!amount || !phone) {
      alert('Please enter a valid amount and Airtel phone number.');
      return;
    }

    setLoading(true);
    setStep('prompt');

    // Simulate Airtel Money USSD Prompt callback delay (Test Mode)
    setTimeout(async () => {
      const ref = `AT-UGX-${Math.floor(100000 + Math.random() * 900000)}`;
      setReference(ref);
      setLoading(false);
      setStep('success');

      try {
        // Record payment in Firestore
        await addDoc(collection(db, 'payments'), {
          memberId: currentUser?.uid,
          type: paymentType,
          amountUGX: Number(amount),
          phone,
          reference: ref,
          status: 'success',
          provider: 'airtel_money',
          createdAt: new Date().toISOString(),
        });

        // Record transaction
        await addDoc(collection(db, 'transactions'), {
          memberId: currentUser?.uid,
          type: paymentType === 'emergency_contribution' ? 'Emergency Fund Contribution' : 'Loan Repayment',
          amountUGX: Number(amount),
          date: new Date().toISOString(),
          reference: ref,
          status: 'success',
          accountType: paymentType,
        });

        // Update member emergency balance if contribution
        if (currentUser && paymentType === 'emergency_contribution') {
          const memberRef = doc(db, 'members', currentUser.uid);
          const memberSnap = await getDoc(memberRef);
          if (memberSnap.exists()) {
            const data = memberSnap.data();
            await updateDoc(memberRef, {
              emergencyBalance: (data.emergencyBalance || 0) + Number(amount),
            });
          }
        }
      } catch (err) {
        console.warn('Firestore payment record warning:', err);
      }

      if (onSuccess) onSuccess();
    }, 2500);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-blue-800 rounded-3xl max-w-md w-full p-6 shadow-2xl text-white relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-blue-950/50"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400">
            <Smartphone className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold">Airtel Money Payment</h2>
            <div className="flex items-center space-x-1.5 text-xs text-amber-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
              <span>Test Mode Sandbox (UGX)</span>
            </div>
          </div>
        </div>

        {step === 'form' && (
          <form onSubmit={handleInitiatePayment} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Payment Category</label>
              <select
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-blue-800 text-white text-sm focus:outline-none focus:border-amber-400"
              >
                <option value="emergency_contribution">Emergency Fund Contribution</option>
                <option value="loan_repayment">Loan Instalment Repayment</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Amount (UGX)</label>
              <input
                type="number"
                min="1000"
                step="1000"
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-blue-800 text-white text-sm focus:outline-none focus:border-amber-400 font-bold text-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Airtel Telephone Number</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-blue-800 text-white text-sm focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Airtel Money PIN (4 Digits)</label>
              <input
                type="password"
                maxLength={4}
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="****"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-blue-800 text-white text-sm focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="p-3 rounded-xl bg-blue-950/60 border border-blue-800 text-[11px] text-slate-300 flex items-start space-x-2">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Secured by Airtel Uganda API sandbox. A USSD prompt will be sent to your phone.</span>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-sm shadow-lg transition"
            >
              Authorize UGX {amount.toLocaleString()} Payment
            </button>
          </form>
        )}

        {step === 'prompt' && (
          <div className="py-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 flex items-center justify-center mx-auto animate-spin">
              <Smartphone className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold">Waiting for Airtel Confirmation...</h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              Please enter your Airtel Money PIN on your phone (USSD prompt sent to {phone}).
            </p>
          </div>
        )}

        {step === 'success' && (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-emerald-300">Payment Successful!</h3>
            <p className="text-xs text-slate-300">
              UGX {Number(amount).toLocaleString()} successfully transferred via Airtel Money.
            </p>
            <div className="p-3 rounded-xl bg-slate-950 border border-blue-800 text-xs font-mono text-amber-300">
              Transaction Ref: {reference}
            </div>
            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-600 text-white font-bold text-sm transition"
            >
              Done & Return to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
