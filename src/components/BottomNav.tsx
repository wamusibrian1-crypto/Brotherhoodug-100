/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, PiggyBank, AlertTriangle, CreditCard, Settings } from 'lucide-react';

export type BottomNavTab = 'home' | 'savings' | 'advance' | 'loans' | 'more';

interface BottomNavProps {
  activeTab: BottomNavTab;
  onChangeTab: (tab: BottomNavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChangeTab }) => {
  const tabs = [
    { id: 'home' as BottomNavTab, label: 'HOME', icon: Home },
    { id: 'savings' as BottomNavTab, label: 'SAVINGS', icon: PiggyBank },
    { id: 'advance' as BottomNavTab, label: 'ADVANCE', icon: AlertTriangle },
    { id: 'loans' as BottomNavTab, label: 'LOANS', icon: CreditCard },
    { id: 'more' as BottomNavTab, label: 'MORE', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#F4F6FA] shadow-lg z-50 py-2 px-4">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onChangeTab(t.id)}
              className="flex flex-col items-center justify-center py-1 px-2 relative transition group"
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
                {t.label}
              </span>
              {isActive && (
                <div className="absolute -bottom-1 w-6 h-0.5 bg-[#DDB642] rounded-full"></div>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
