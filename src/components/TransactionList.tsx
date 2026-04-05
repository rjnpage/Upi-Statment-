import React from 'react';
import { Transaction } from '../types';
import { format } from 'date-fns';
import { ArrowUpRight, ArrowDownLeft, ShoppingBag, Coffee, Zap, CreditCard, MoreHorizontal } from 'lucide-react';
import { cn } from '../lib/utils';

interface Props {
  transactions: Transaction[];
}

const categoryIcons: Record<string, React.ReactNode> = {
  'Food': <Coffee className="w-4 h-4" />,
  'Shopping': <ShoppingBag className="w-4 h-4" />,
  'Bills': <Zap className="w-4 h-4" />,
  'Transport': <CreditCard className="w-4 h-4" />,
};

export const TransactionList: React.FC<Props> = ({ transactions }) => {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-200">
        <p className="text-gray-500">No transactions found. Try importing some!</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-50">
        <h2 className="text-lg font-semibold text-gray-900">Recent Transactions</h2>
      </div>
      <div className="divide-y divide-gray-50">
        {transactions.map((t) => (
          <div key={t.id} className="p-4 hover:bg-gray-50 transition-colors flex items-center justify-between group">
            <div className="flex items-center gap-4">
              <div className={cn(
                "p-3 rounded-xl",
                t.type === 'debit' ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
              )}>
                {t.type === 'debit' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="font-medium text-gray-900">{t.merchant}</h3>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    {categoryIcons[t.category] || <MoreHorizontal className="w-3 h-3" />}
                    {t.category}
                  </span>
                  <span>•</span>
                  <span>{format(new Date(t.date), 'MMM d, h:mm a')}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className={cn(
                "font-semibold",
                t.type === 'debit' ? "text-gray-900" : "text-green-600"
              )}>
                {t.type === 'debit' ? '-' : '+'}₹{t.amount.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
