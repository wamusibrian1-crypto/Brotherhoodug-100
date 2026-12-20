/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Bell, LogOut, User, Menu, X, Landmark, Smartphone } from 'lucide-react';
import { db } from '../firebase';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { NotificationItem } from '../types';

export const Navbar: React.FC<{ onOpenReports?: () => void }> = ({ onOpenReports }) => {
  const { currentUser, logout } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    const fetchNotifications = async () => {
      try {
        const q = query(collection(db, 'notifications'), where('memberId', 'in', [currentUser.uid, 'all']));
        const snap = await getDocs(q);
        const list: NotificationItem[] = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() } as NotificationItem));
        setNotifications(list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      } catch (e) {
        // Fallback demo notifications
        setNotifications([
          {
            id: 'n1',
            memberId: currentUser.uid,
            title: 'Welcome to Brotherhood UG',
            message: 'Your account is active. Together we grow!',
            type: 'success',
            read: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: 'n2',
            memberId: currentUser.uid,
            title: 'Monthly Savings Interest',
            message: 'November interest of UGX 25,000 has been credited.',
            type: 'info',
            read: false,
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          }
        ]);
      }
    };
    fetchNotifications();
  }, [currentUser]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = async () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    try {
      for (const n of notifications) {
        if (!n.read) {
          await updateDoc(doc(db, 'notifications', n.id), { read: true });
        }
      }
    } catch (e) {
      // offline fallback
    }
  };

  return (
    <header className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 text-white shadow-xl border-b border-amber-500/30 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-blue-950 font-bold text-2xl border border-amber-300">
            <Landmark className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-white via-amber-200 to-amber-400 bg-clip-text text-transparent">
                BROTHERHOOD UG
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-semibold uppercase tracking-widest hidden sm:inline-block">
                UGX Banking
              </span>
            </div>
            <p className="text-xs text-amber-300/80 font-medium tracking-wide">TOGETHER WE GROW.</p>
          </div>
        </div>

        {/* Right Info & Actions */}
        {currentUser && (
          <div className="flex items-center space-x-4">
            {/* Airtel Money Status Badge */}
            <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-red-600/20 border border-red-500/30 text-red-300 text-xs font-medium">
              <Smartphone className="w-3.5 h-3.5 text-red-400 animate-pulse" />
              <span>Airtel Money: <strong className="text-white">TEST MODE</strong></span>
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifs(!showNotifs)}
                className="p-2 rounded-xl bg-blue-900/50 border border-blue-700/50 text-amber-300 hover:bg-blue-800 transition relative"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-500 text-blue-950 text-xs font-bold flex items-center justify-center shadow">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifs && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-slate-900 border border-blue-800 rounded-2xl shadow-2xl overflow-hidden z-50 text-white">
                  <div className="p-4 bg-blue-950 border-b border-blue-800 flex items-center justify-between">
                    <h3 className="font-bold text-sm flex items-center space-x-2">
                      <Bell className="w-4 h-4 text-amber-400" />
                      <span>Notifications ({unreadCount} unread)</span>
                    </h3>
                    <button
                      onClick={markAllRead}
                      className="text-xs text-amber-400 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-blue-900/40">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 text-sm">No notifications yet.</div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className={`p-3.5 hover:bg-blue-900/30 transition ${!n.read ? 'bg-blue-900/20' : ''}`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-amber-300">{n.title}</span>
                            <span className="text-[10px] text-slate-400">{new Date(n.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-xs text-slate-200">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Badge */}
            <div className="hidden lg:flex items-center space-x-3 bg-blue-900/40 border border-blue-700/40 rounded-xl px-3 py-1.5">
              <div className="w-8 h-8 rounded-full bg-amber-500 text-blue-950 font-bold flex items-center justify-center text-sm shadow">
                {currentUser.displayName.charAt(0)}
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-white truncate max-w-[120px]">{currentUser.displayName}</div>
                <div className="text-[10px] text-amber-300 uppercase tracking-wider font-semibold">
                  {currentUser.role} • {currentUser.membershipNumber}
                </div>
              </div>
            </div>

            {/* Reports Button */}
            {onOpenReports && (
              <button
                onClick={onOpenReports}
                className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-blue-950 font-bold text-xs shadow-md hover:from-amber-400 hover:to-amber-500 transition"
              >
                <span>Reports & Statements</span>
              </button>
            )}

            {/* Logout */}
            <button
              onClick={logout}
              className="p-2 rounded-xl bg-red-600/20 border border-red-500/30 text-red-300 hover:bg-red-600/30 transition"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
