/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { MemberDashboard } from './components/MemberDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { TreasurerDashboard } from './components/TreasurerDashboard';
import { ReportsModal } from './components/ReportsModal';
import { initializeDatabase } from './utils/seedData';
import { testConnection } from './firebase';

function MainApp() {
  const { currentUser, loading } = useAuth();
  const [isReportsOpen, setIsReportsOpen] = useState(false);

  useEffect(() => {
    initializeDatabase();
    testConnection();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 font-sans flex flex-col text-slate-100">
      <Navbar onOpenReports={() => setIsReportsOpen(true)} />

      <main className="flex-1">
        {!currentUser ? (
          <WelcomeScreen />
        ) : currentUser.role === 'admin' ? (
          <AdminDashboard />
        ) : currentUser.role === 'treasurer' ? (
          <TreasurerDashboard />
        ) : (
          <MemberDashboard />
        )}
      </main>

      <ReportsModal
        isOpen={isReportsOpen}
        onClose={() => setIsReportsOpen(false)}
      />

      <footer className="bg-slate-950 border-t border-blue-900/40 py-6 text-center text-xs text-slate-400">
        <p>BROTHERHOOD UG • TOGETHER WE GROW. Uganda Shillings (UGX) Welfare, Savings & Loan Management Platform.</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
