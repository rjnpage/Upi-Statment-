export interface Transaction {
  id: string;
  amount: number;
  date: string; // ISO string
  merchant: string;
  category: string;
  type: 'debit' | 'credit';
  rawSms?: string;
  notes?: string;
  uid: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  monthlyBudget?: number;
  categories: string[];
}

export interface AIInsight {
  title: string;
  content: string;
  type: 'saving' | 'warning' | 'tip';
  date: string;
}
