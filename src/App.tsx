/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { SmsImporter } from './components/SmsImporter';
import { PdfImporter } from './components/PdfImporter';
import { AIInsights } from './components/AIInsights';
import { Transaction } from './types';
import { LayoutDashboard, List, PlusCircle, BrainCircuit, ShieldCheck, IndianRupee, FileText, MessageSquare } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const [user, loading] = useAuthState(auth);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'import'>('dashboard');
  const [importType, setImportType] = useState<'sms' | 'pdf'>('sms');

  // Firestore query for transactions
  const transactionsQuery = user 
    ? query(
        collection(db, 'transactions'), 
        where('uid', '==', user.uid),
        orderBy('date', 'desc'),
        limit(50)
      )
    : null;

  const [transactionsSnapshot, transactionsLoading] = useCollection(transactionsQuery);

  const transactions: Transaction[] = transactionsSnapshot?.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Transaction)) || [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 font-medium">Initializing UPI Analyzer...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-600 rounded-lg">
              <IndianRupee className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              UPI Analyzer AI
            </h1>
          </div>
          <Auth />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 pb-24">
        {!user ? (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto space-y-6">
              <div className="p-4 bg-indigo-50 w-fit mx-auto rounded-full">
                <ShieldCheck className="w-12 h-12 text-indigo-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">Secure UPI Analysis</h2>
              <p className="text-gray-500 leading-relaxed">
                Analyze your UPI transactions privately. We don't connect to your bank. 
                Just paste your SMS and get smart insights.
              </p>
              <div className="pt-4">
                <Auth />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* AI Insights Banner */}
            <AIInsights transactions={transactions} />

            {/* Tab Content */}
            <div className="min-h-[400px]">
              {activeTab === 'dashboard' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <Dashboard transactions={transactions} />
                </div>
              )}
              {activeTab === 'transactions' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <TransactionList transactions={transactions} />
                </div>
              )}
              {activeTab === 'import' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex gap-4 mb-6">
                    <button
                      onClick={() => setImportType('sms')}
                      className={cn(
                        "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all",
                        importType === 'sms' ? "bg-white text-indigo-600 shadow-sm border border-indigo-100" : "text-gray-500 hover:bg-gray-100"
                      )}
                    >
                      <MessageSquare className="w-5 h-5" />
                      SMS Import
                    </button>
                    <button
                      onClick={() => setImportType('pdf')}
                      className={cn(
                        "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all",
                        importType === 'pdf' ? "bg-white text-indigo-600 shadow-sm border border-indigo-100" : "text-gray-500 hover:bg-gray-100"
                      )}
                    >
                      <FileText className="w-5 h-5" />
                      PDF Statement
                    </button>
                  </div>
                  {importType === 'sms' ? <SmsImporter /> : <PdfImporter />}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation (Mobile Friendly) */}
      {user && (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-lg border border-gray-100 shadow-xl rounded-2xl px-2 py-2 flex items-center gap-1 z-50">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all",
              activeTab === 'dashboard' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "text-gray-500 hover:bg-gray-50"
            )}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all",
              activeTab === 'transactions' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "text-gray-500 hover:bg-gray-50"
            )}
          >
            <List className="w-5 h-5" />
            <span className="hidden sm:inline">History</span>
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all",
              activeTab === 'import' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "text-gray-500 hover:bg-gray-50"
            )}
          >
            <PlusCircle className="w-5 h-5" />
            <span className="hidden sm:inline">Import SMS</span>
          </button>
        </nav>
      )}
    </div>
  );
}
