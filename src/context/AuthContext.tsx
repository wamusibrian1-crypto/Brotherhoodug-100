/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { auth, db } from '../firebase';
import { signInWithPopup, GoogleAuthProvider, signOut as fbSignOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AuthContextType {
  currentUser: UserProfile | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  loginAsDemo: (role: UserRole) => void;
  logout: () => Promise<void>;
  registerMember: (data: { fullName: string; phone: string; email: string; nationalId: string; role?: UserRole }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('brotherhood_ug_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('brotherhood_ug_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('brotherhood_ug_user');
    }
  }, [currentUser]);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDocRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userDocRef);

      if (userSnap.exists()) {
        const profile = userSnap.data() as UserProfile;
        setCurrentUser(profile);
      } else {
        const newProfile: UserProfile = {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || 'Brotherhood Member',
          role: 'member',
          membershipNumber: `BUG-${Math.floor(1000 + Math.random() * 9000)}`,
          phone: user.phoneNumber || '+256 700 000000',
          status: 'active',
          createdAt: new Date().toISOString(),
        };
        await setDoc(userDocRef, newProfile, { merge: true });
        setCurrentUser(newProfile);
      }
    } catch (error: any) {
      console.warn('Google login popup closed or failed:', error?.message);
      // Graceful fallback to demo access when popup is closed by user or blocked
      loginAsDemo('member');
    } finally {
      setLoading(false);
    }
  };

  const loginAsDemo = (role: UserRole) => {
    const demoUsers: Record<UserRole, UserProfile> = {
      member: {
        uid: 'demo-member-uid-123',
        email: 'member@brotherhood.ug',
        displayName: 'Ronald Mugisha (Member)',
        role: 'member',
        membershipNumber: 'BUG-1001',
        phone: '+256 772 123456',
        status: 'active',
        nationalId: 'CM12345678ABCD',
        createdAt: new Date().toISOString(),
      },
      admin: {
        uid: 'demo-admin-uid-456',
        email: 'admin@brotherhood.ug',
        displayName: 'Grace Nakato (Administrator)',
        role: 'admin',
        membershipNumber: 'BUG-ADMIN-01',
        phone: '+256 752 987654',
        status: 'active',
        createdAt: new Date().toISOString(),
      },
      treasurer: {
        uid: 'demo-treasurer-uid-789',
        email: 'treasurer@brotherhood.ug',
        displayName: 'David Okello (Treasurer)',
        role: 'treasurer',
        membershipNumber: 'BUG-TR-01',
        phone: '+256 782 555666',
        status: 'active',
        createdAt: new Date().toISOString(),
      },
    };
    setCurrentUser(demoUsers[role]);
  };

  const logout = async () => {
    try {
      await fbSignOut(auth);
    } catch (e) {
      console.error(e);
    }
    setCurrentUser(null);
    localStorage.removeItem('brotherhood_ug_user');
  };

  const registerMember = async (data: { fullName: string; phone: string; email: string; nationalId: string; role?: UserRole }) => {
    const newUid = `user-${Date.now()}`;
    const newProfile: UserProfile = {
      uid: newUid,
      email: data.email,
      displayName: data.fullName,
      role: data.role || 'member',
      membershipNumber: `BUG-${Math.floor(2000 + Math.random() * 8000)}`,
      phone: data.phone,
      status: 'active',
      nationalId: data.nationalId,
      createdAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, 'users', newUid), newProfile, { merge: true });
      await setDoc(doc(db, 'members', newUid), {
        id: newUid,
        userId: newUid,
        fullName: data.fullName,
        membershipNumber: newProfile.membershipNumber,
        phone: data.phone,
        email: data.email,
        nationalId: data.nationalId,
        status: 'active',
        registrationDate: new Date().toISOString(),
        sharesCount: 0,
        savingsBalance: 0,
        emergencyBalance: 200000,
        accumulatedInterest: 0,
        outstandingLoanBalance: 0,
        monthlyRepayment: 0,
      }, { merge: true });
    } catch (e) {
      console.warn('Firestore write warning during registration:', e);
    }
    setCurrentUser(newProfile);
  };

  return (
    <AuthContext.Provider value={{ currentUser, loading, loginWithGoogle, loginAsDemo, logout, registerMember }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
