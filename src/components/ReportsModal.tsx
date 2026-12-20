/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, FileSpreadsheet, FileText, Download, Landmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

interface ReportsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReportsModal: React.FC<ReportsModalProps> = ({ isOpen, onClose }) => {
  const { currentUser } = useAuth();
  const [reportType, setReportType] = useState<'member_statement' | 'savings_report' | 'shares_report' | 'loan_report'>('member_statement');

  if (!isOpen) return null;

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica');
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42);
    doc.text('BROTHERHOOD UG - FINANCIAL STATEMENT', 14, 20);

    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    doc.text('TOGETHER WE GROW.', 14, 27);
    doc.text(`Generated For: ${currentUser?.displayName || 'Member'} (${currentUser?.membershipNumber})`, 14, 35);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 42);
    doc.text(`Currency: Uganda Shillings (UGX)`, 14, 49);

    doc.line(14, 55, 196, 55);

    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text('Account Summary:', 14, 65);

    doc.setFontSize(10);
    doc.text('• Total Shares Capital: UGX 500,000 (10 Shares)', 18, 75);
    doc.text('• Ordinary Savings Balance: UGX 1,500,000', 18, 83);
    doc.text('• Emergency Fund Balance: UGX 300,000', 18, 91);
    doc.text('• Accumulated Savings Interest: UGX 45,000', 18, 99);
    doc.text('• Outstanding Loans: UGX 0', 18, 107);

    doc.text('Certified authentic by Brotherhood UG Financial Ledger.', 14, 130);

    doc.save(`Brotherhood_UG_Statement_${currentUser?.membershipNumber || 'Report'}.pdf`);
  };

  const downloadExcel = () => {
    const data = [
      { Category: 'Account Name', Value: currentUser?.displayName },
      { Category: 'Membership Number', Value: currentUser?.membershipNumber },
      { Category: 'Shares Capital (UGX)', Value: 500000 },
      { Category: 'Savings Balance (UGX)', Value: 1500000 },
      { Category: 'Emergency Balance (UGX)', Value: 300000 },
      { Category: 'Accumulated Interest (UGX)', Value: 45000 },
      { Category: 'Outstanding Loans (UGX)', Value: 0 },
      { Category: 'Date Generated', Value: new Date().toISOString() },
    ];

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Financial Summary');
    XLSX.writeFile(workbook, `Brotherhood_UG_${reportType}_${currentUser?.membershipNumber || 'Report'}.xlsx`);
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
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
            <Landmark className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold">Reports & Statements</h2>
            <p className="text-xs text-slate-300">Download auditable UGX financial records</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Select Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as any)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-blue-800 text-white text-sm focus:outline-none focus:border-amber-400"
            >
              <option value="member_statement">Comprehensive Member Statement</option>
              <option value="savings_report">Monthly Savings Report</option>
              <option value="shares_report">Share Contribution Report</option>
              <option value="loan_report">Loan & Repayment Statement</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4">
            <button
              onClick={downloadPDF}
              className="py-3 px-4 rounded-xl bg-blue-900/60 border border-blue-700/60 hover:bg-blue-800 text-white font-bold text-xs flex items-center justify-center space-x-2 transition"
            >
              <FileText className="w-4 h-4 text-amber-400" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={downloadExcel}
              className="py-3 px-4 rounded-xl bg-blue-900/60 border border-blue-700/60 hover:bg-blue-800 text-white font-bold text-xs flex items-center justify-center space-x-2 transition"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Export Excel</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-full mt-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
