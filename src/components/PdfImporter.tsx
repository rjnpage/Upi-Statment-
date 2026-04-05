import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { parsePdfToTransactions } from '../services/geminiService';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, writeBatch, doc } from 'firebase/firestore';
import { FileText, Loader2, CheckCircle2, AlertCircle, UploadCloud, X } from 'lucide-react';
import { Transaction } from '../types';
import { cn } from '../lib/utils';

export const PdfImporter: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [count, setCount] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setStatus('idle');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false
  });

  const handleImport = async () => {
    if (!file || !auth.currentUser) return;

    setLoading(true);
    setStatus('idle');
    setCount(0);

    try {
      // Convert file to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
      });
      reader.readAsDataURL(file);
      const pdfBase64 = await base64Promise;

      const parsedTransactions = await parsePdfToTransactions(pdfBase64);
      
      if (parsedTransactions.length > 0) {
        const batch = writeBatch(db);
        parsedTransactions.forEach((t) => {
          const newDocRef = doc(collection(db, 'transactions'));
          batch.set(newDocRef, {
            amount: t.amount,
            date: t.date || new Date().toISOString(),
            merchant: t.merchant || 'Unknown Merchant',
            category: t.category || 'Uncategorized',
            type: (t.type as 'debit' | 'credit') || 'debit',
            uid: auth.currentUser!.uid,
            notes: 'Imported from PDF',
          });
        });

        await batch.commit();
        setCount(parsedTransactions.length);
        setStatus('success');
        setFile(null);
        setTimeout(() => setStatus('idle'), 5000);
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error("PDF Import failed:", error);
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="w-5 h-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-gray-900">Import Bank Statement (PDF)</h2>
      </div>
      
      <p className="text-sm text-gray-500 mb-6">
        Upload your bank statement PDF. Gemini AI will extract UPI transactions and categorize them automatically.
      </p>

      {!file ? (
        <div 
          {...getRootProps()} 
          className={cn(
            "border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all",
            isDragActive ? "border-indigo-500 bg-indigo-50" : "border-gray-200 hover:border-indigo-400 hover:bg-gray-50"
          )}
        >
          <input {...getInputProps()} />
          <UploadCloud className="w-10 h-10 text-gray-400 mx-auto mb-4" />
          <p className="text-sm font-medium text-gray-700">
            {isDragActive ? "Drop the PDF here" : "Click or drag bank statement PDF here"}
          </p>
          <p className="text-xs text-gray-400 mt-2">Only PDF files are supported</p>
        </div>
      ) : (
        <div className="bg-gray-50 p-4 rounded-xl flex items-center justify-between border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{file.name}</p>
              <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          </div>
          <button 
            onClick={() => setFile(null)}
            className="p-1 hover:bg-gray-200 rounded-full transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {status === 'success' && (
            <span className="flex items-center gap-1 text-sm text-green-600 font-medium">
              <CheckCircle2 className="w-4 h-4" /> Successfully imported {count} transactions!
            </span>
          )}
          {status === 'error' && (
            <span className="flex items-center gap-1 text-sm text-red-600 font-medium">
              <AlertCircle className="w-4 h-4" /> Failed to analyze PDF.
            </span>
          )}
        </div>
        
        <button
          onClick={handleImport}
          disabled={loading || !file}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing PDF...
            </>
          ) : (
            'Process Statement'
          )}
        </button>
      </div>
    </div>
  );
};
