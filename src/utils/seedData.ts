/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { SystemSettings } from '../types';

export const DEFAULT_SETTINGS: SystemSettings = {
  id: 'global',
  shareValueUGX: 50000,
  monthlyContributionMinUGX: 100000,
  emergencyContributionMinUGX: 20000,
  savingsInterestRate: 10, // 10% policy interest rate
  savingsCalculationBasis: 'closing_balance',
  loanInterestRateDefault: 10, // 10% interest rate
  maxLoanMultiplier: 4,
};

export async function initializeDatabase() {
  try {
    const settingsRef = doc(db, 'settings', 'global');
    const settingsSnap = await getDoc(settingsRef);
    if (!settingsSnap.exists()) {
      await setDoc(settingsRef, DEFAULT_SETTINGS);
    }
  } catch (err) {
    console.warn('Database initialization note:', err);
  }
}
