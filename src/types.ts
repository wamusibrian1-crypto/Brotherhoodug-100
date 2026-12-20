/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'member' | 'admin' | 'treasurer';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  membershipNumber: string;
  phone: string;
  status: 'pending' | 'active' | 'suspended';
  nationalId?: string;
  createdAt: string;
}

export interface Member {
  id: string;
  userId: string;
  fullName: string;
  membershipNumber: string;
  phone: string;
  email: string;
  nationalId: string;
  status: 'pending' | 'active' | 'suspended';
  registrationDate: string;
  emergencyBalance: number;
  outstandingLoanBalance: number;
  monthlyRepayment: number;
}

export interface EmergencyContribution {
  id: string;
  memberId: string;
  amountUGX: number;
  date: string;
  reference: string;
  status: 'pending' | 'success' | 'failed' | 'reversed';
  paymentMethod: 'airtel_money';
}

export interface LoanApplication {
  id: string;
  memberId: string;
  requestedAmountUGX: number;
  purpose: string;
  repaymentPeriodMonths: number;
  phone: string;
  status: 'pending' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'disbursed' | 'completed';
  reviewNotes?: string;
  approvedAmountUGX?: number;
  approvedInterestRate?: number;
  approvedDurationMonths?: number;
  createdAt: string;
  reviewedBy?: string;
}

export interface Loan {
  id: string;
  memberId: string;
  loanApplicationId: string;
  principalUGX: number;
  interestRate: number;
  interestChargedUGX: number;
  totalRepaymentUGX: number;
  monthlyInstalmentUGX: number;
  amountPaidUGX: number;
  outstandingPrincipalUGX: number;
  outstandingInterestUGX: number;
  remainingInstalments: number;
  status: 'active' | 'disbursed' | 'completed' | 'defaulted';
  disbursementDate: string;
  dueDateUGX?: string;
}

export interface Payment {
  id: string;
  memberId: string;
  type: 'emergency_contribution' | 'loan_repayment' | 'emergency';
  amountUGX: number;
  phone: string;
  reference: string;
  status: 'pending' | 'success' | 'failed' | 'reversed';
  provider: 'airtel_money';
  createdAt: string;
}

export interface Disbursement {
  id: string;
  loanId: string;
  memberId: string;
  amountUGX: number;
  phone: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  reference: string;
  authorizedBy: string;
  createdAt: string;
}

export interface FinancialTransaction {
  id: string;
  memberId: string;
  type: string;
  amountUGX: number;
  date: string;
  reference: string;
  status: string;
  accountType: 'emergency' | 'loan_repayment' | 'disbursement' | 'interest';
}

export interface NotificationItem {
  id: string;
  memberId: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

export interface SystemSettings {
  id: string;
  emergencyContributionMinUGX: number;
  loanInterestRateDefault: number;
  maxLoanMultiplier: number; // 0.8 (80% of emergency fund)
  savingsInterestRate?: number;
  shareValueUGX?: number;
  monthlyContributionMinUGX?: number;
  minLoanAmountUGX?: number;
  maxLoanAmountUGX?: number;
  memberApprovalRequired?: boolean;
  savingsCalculationBasis?: string;
}
