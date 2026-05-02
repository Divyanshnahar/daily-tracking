'use client';

import { useState } from 'react';
import { CustomColumn } from '@/lib/constants';

interface Props {
  onClose: () => void;
  onAdd: (col: CustomColumn) => void;
}

export default function AddColumnModal({ onClose, onAdd }: Props) {
  const [name, setName] = useState('');
  const [type, setType] = useState<'checkbox' | 'number'>('checkbox');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('Please enter a column name');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/columns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), type }),
      });
      const data = await res.json();
      if (data.ok) {
        onAdd(data.column);
        onClose();
      } else {
        setError(data.error || 'Failed to add column');
      }
    } catch {
      setError('Network error, please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative w-full max-w-md rounded-2xl bg-[#16162a] border border-[#2d2d50] shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#2d2d50]">
          <div>
            <h2 className="text-xl font-bold text-white">Add Custom Column</h2>
            <p className="text-sm text-slate-400 mt-0.5">Track anything you want across all months</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#2d2d50] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Column Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="e.g. Meditate, Read book, Sleep 8hrs..."
              className="w-full bg-[#11111b] border border-[#2d2d50] rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              autoFocus
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              Column Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setType('checkbox')}
                className={`relative p-4 rounded-xl border-2 transition-all text-left ${
                  type === 'checkbox'
                    ? 'border-indigo-500 bg-indigo-500/10'
                    : 'border-[#2d2d50] bg-[#11111b] hover:border-[#4a4a80]'
                }`}
              >
                {type === 'checkbox' && (
                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-indigo-500 flex items-center justify-center">
                    <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                <div className="text-2xl mb-2">☑️</div>
                <div className="text-sm font-semibold text-white">Checkbox</div>
                <div className="text-xs text-slate-400 mt-1">Done / Not done</div>
              </button>

              <button
                onClick={() => setType('number')}
                className={`relative p-4 rounded-xl border-2 transition-all text-left ${
                  type === 'number'
                    ? 'border-indigo-500 bg-indigo-500/10'
                    : 'border-[#2d2d50] bg-[#11111b] hover:border-[#4a4a80]'
                }`}
              >
                {type === 'number' && (
                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-indigo-500 flex items-center justify-center">
                    <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                <div className="text-2xl mb-2">🔢</div>
                <div className="text-sm font-semibold text-white">Number</div>
                <div className="text-xs text-slate-400 mt-1">Count / Amount</div>
              </button>
            </div>
          </div>

          {error && (
            <p className="text-rose-400 text-sm flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 pt-0">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-[#2d2d50] text-slate-300 hover:bg-[#2d2d50] transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !name.trim()}
            className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full spinner" />
                Adding...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Column
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
