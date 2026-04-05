import React, { useState } from 'react';
import { parseSmsToTransaction } from '../services/geminiService';
import { db, auth } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { MessageSquare, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Transaction } from '../types';

export const SmsImporter: React.FC = () => {
  const [smsText, setSmsText] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleImport = async () => {
    if (!smsText.trim() || !auth.currentUser) return;

    setLoading(true);
    setStatus('idle');
    try {
      const parsed = await parseSmsToTransaction(smsText);
      if (parsed && parsed.amount) {
        const transaction: Omit<Transaction, 'id'> = {
          amount: parsed.amount,
          date: parsed.date || new Date().toISOString(),
          merchant: parsed.merchant || 'Unknown Merchant',
          category: parsed.category || 'Uncategorized',
          type: (parsed.type as 'debit' | 'credit') || 'debit',
          uid: auth.currentUser.uid,
          rawSms: smsText,
        };

        await addDoc(collection(db, 'transactions'), transaction);
        setSmsText('');
        setStatus('success');
        setTimeout(() => setStatus('idle'), 3000);
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error("Import failed:", error);
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare className="w-5 h-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-gray-900">Import UPI SMS</h2>
      </div>
      
      <p className="text-sm text-gray-500 mb-4">
        Paste the transaction SMS from Google Pay, PhonePe, or Paytm to auto-detect details.
      </p>

      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 mb-2">
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider w-full">Sample SMS (Click to copy):</span>
          {[
            "Paid Rs. 500 to Swiggy via UPI.",
            "Received Rs. 1200 from Rahul for Dinner.",
            "Transaction of Rs. 2500 at Amazon.in successful.",
            "Paid Rs. 150 to Chai Point via UPI."
          ].map((sample, i) => (
            <button
              key={i}
              onClick={() => setSmsText(sample)}
              className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-2 py-1 rounded-md transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>

        <textarea
          value={smsText}
          onChange={(e) => setSmsText(e.target.value)}
          placeholder="e.g. Paid Rs. 500 to Merchant Name via UPI..."
          className="w-full h-32 p-4 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all"
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {status === 'success' && (
              <span className="flex items-center gap-1 text-sm text-green-600 font-medium">
                <CheckCircle2 className="w-4 h-4" /> Imported successfully!
              </span>
            )}
            {status === 'error' && (
              <span className="flex items-center gap-1 text-sm text-red-600 font-medium">
                <AlertCircle className="w-4 h-4" /> Failed to parse SMS.
              </span>
            )}
          </div>
          
          <button
            onClick={handleImport}
            disabled={loading || !smsText.trim()}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Import Transaction'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
